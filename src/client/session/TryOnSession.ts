import { JobDto, RuntimeInfoDto } from "@/application/dto/contract";
import { ImageRole } from "@/core/entities/ImageRole";
import { JobStatus } from "@/core/entities/JobStatus";
import { AppError, ConfigurationError, SerializedError } from "@/core/errors/AppError";
import { ByteSize } from "@/core/values/ByteSize";
import { ValidationPipeline } from "@/domain/validation/ValidationPipeline";
import { ImageCandidate } from "@/domain/validation/ImageCandidate";
import { MaxSizeRule, MinSizeRule, SupportedFormatRule } from "@/domain/validation/rules";
import { TryOnApiClient } from "@/client/api/TryOnApiClient";
import { ImagePreparationPipeline, PreparationStage } from "@/client/imaging/ImagePreparationPipeline";
import { PreparedImage } from "@/client/imaging/PreparedImage";
import { PollingScheduler } from "./PollingScheduler";
import { ProgressEstimator } from "./ProgressEstimator";
import { SessionPhase } from "./SessionPhase";

export interface SessionState {
  readonly phase: SessionPhase;
  readonly ready: boolean;
  readonly runtime: RuntimeInfoDto | null;
  readonly images: Readonly<Record<ImageRole, PreparedImage | null>>;
  readonly stages: Readonly<Record<ImageRole, PreparationStage | null>>;
  readonly fieldErrors: Readonly<Record<ImageRole, string | null>>;
  readonly job: JobDto | null;
  readonly progress: number;
  readonly elapsedMs: number;
  readonly error: SerializedError | null;
}

type Listener = () => void;

const defaultRuntime: RuntimeInfoDto = {
  provider: "unknown",
  mocked: false,
  maxFileSizeBytes: 25 * 1024 * 1024,
  targetFileSizeBytes: 1400 * 1024,
  maxEdgePx: 1536,
  expectedDurationMs: 26000,
  submitTimeoutMs: 60000,
};

export class TryOnSession {
  private state: SessionState;

  private readonly listeners = new Set<Listener>();

  private readonly scheduler = new PollingScheduler();

  private estimator = new ProgressEstimator(defaultRuntime.expectedDurationMs);

  private pipeline: ImagePreparationPipeline | null = null;

  private submitController: AbortController | null = null;

  private ticker: ReturnType<typeof setInterval> | null = null;

  private startedAt = 0;

  constructor(private readonly api: TryOnApiClient = new TryOnApiClient()) {
    this.state = TryOnSession.initialState();
  }

  private static initialState(): SessionState {
    return {
      phase: SessionPhase.Intro,
      ready: false,
      runtime: null,
      images: { [ImageRole.Person]: null, [ImageRole.Product]: null },
      stages: { [ImageRole.Person]: null, [ImageRole.Product]: null },
      fieldErrors: { [ImageRole.Person]: null, [ImageRole.Product]: null },
      job: null,
      progress: 0,
      elapsedMs: 0,
      error: null,
    };
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  snapshot = (): SessionState => this.state;

  async initialize(): Promise<void> {
    if (this.state.ready) {
      return;
    }
    const runtime = await this.api.runtimeInfo().catch(() => defaultRuntime);
    this.estimator = new ProgressEstimator(runtime.expectedDurationMs);
    this.pipeline = new ImagePreparationPipeline(
      ValidationPipeline.of<ImageCandidate>(
        "client-file",
        new SupportedFormatRule(),
        new MinSizeRule(ByteSize.fromKilobytes(1)),
        new MaxSizeRule(ByteSize.fromBytes(runtime.maxFileSizeBytes)),
      ),
      { maxEdge: runtime.maxEdgePx, targetSize: ByteSize.fromBytes(runtime.targetFileSizeBytes) },
    );
    this.patch({ ready: true, runtime });
  }

  begin(): void {
    this.patch({ phase: SessionPhase.Upload, error: null });
  }

  toIntro(): void {
    this.stopPolling();
    this.patch({ phase: SessionPhase.Intro, error: null });
  }

  backToUpload(): void {
    this.stopPolling();
    this.estimator.reset();
    this.patch({ phase: SessionPhase.Upload, job: null, error: null, progress: 0, elapsedMs: 0 });
  }

  async attach(role: ImageRole, file: File): Promise<void> {
    const pipeline = await this.requirePipeline();
    this.state.images[role]?.dispose();
    this.patch({
      images: { ...this.state.images, [role]: null },
      stages: { ...this.state.stages, [role]: PreparationStage.Validating },
      fieldErrors: { ...this.state.fieldErrors, [role]: null },
    });

    const outcome = await pipeline.prepare(role, file, (stage) => {
      this.patch({ stages: { ...this.state.stages, [role]: stage } });
    });

    outcome.match({
      ok: (prepared) => {
        this.patch({
          images: { ...this.state.images, [role]: prepared },
          stages: { ...this.state.stages, [role]: null },
          fieldErrors: { ...this.state.fieldErrors, [role]: null },
        });
      },
      err: (error) => {
        this.patch({
          stages: { ...this.state.stages, [role]: null },
          fieldErrors: { ...this.state.fieldErrors, [role]: error.message },
        });
      },
    });
  }

  private async requirePipeline(): Promise<ImagePreparationPipeline> {
    if (!this.pipeline) {
      await this.initialize();
    }
    if (!this.pipeline) {
      throw new ConfigurationError("Обработчик фотографий не инициализирован.");
    }
    return this.pipeline;
  }

  detach(role: ImageRole): void {
    this.state.images[role]?.dispose();
    this.patch({
      images: { ...this.state.images, [role]: null },
      fieldErrors: { ...this.state.fieldErrors, [role]: null },
      stages: { ...this.state.stages, [role]: null },
    });
  }

  get canStart(): boolean {
    return Boolean(this.state.images[ImageRole.Person] && this.state.images[ImageRole.Product]);
  }

  async start(): Promise<void> {
    const person = this.state.images[ImageRole.Person];
    const product = this.state.images[ImageRole.Product];
    if (!person || !product) {
      return;
    }

    this.submitController?.abort();
    this.submitController = new AbortController();
    this.startedAt = Date.now();
    this.estimator.start(this.startedAt);
    this.scheduler.resume();
    this.startTicker();
    this.patch({ phase: SessionPhase.Processing, error: null, progress: 0.02, elapsedMs: 0, job: null });

    const timeoutMs = this.state.runtime?.submitTimeoutMs ?? defaultRuntime.submitTimeoutMs;
    const signal = AbortSignal.any([this.submitController.signal, AbortSignal.timeout(timeoutMs)]);

    try {
      const job = await this.api.submit({ person: person.toFile(), product: product.toFile(), signal });
      this.applyJob(job);
    } catch (cause) {
      if (this.state.phase !== SessionPhase.Processing) {
        return;
      }
      this.fail(AppError.wrap(cause).toJSON());
    }
  }

  async pollNow(): Promise<void> {
    const jobId = this.state.job?.id;
    if (!jobId || this.state.phase !== SessionPhase.Processing) {
      return;
    }
    this.scheduler.clear();
    try {
      this.applyJob(await this.api.job(jobId));
    } catch (cause) {
      const error = AppError.wrap(cause);
      if (error.retryable) {
        this.scheduler.schedule(2000, () => void this.pollNow());
        return;
      }
      this.fail(error.toJSON());
    }
  }

  cancel(): void {
    const jobId = this.state.job?.id;
    this.submitController?.abort();
    this.stopPolling();
    this.estimator.reset();
    if (jobId) {
      void this.api.cancel(jobId).catch(() => undefined);
    }
    this.patch({ phase: SessionPhase.Upload, job: null, progress: 0, elapsedMs: 0, error: null });
  }

  retry(): void {
    void this.start();
  }

  restart(): void {
    this.stopPolling();
    this.submitController?.abort();
    this.estimator.reset();
    for (const role of [ImageRole.Person, ImageRole.Product]) {
      this.state.images[role]?.dispose();
    }
    const runtime = this.state.runtime;
    const ready = this.state.ready;
    this.state = TryOnSession.initialState();
    this.patch({ phase: SessionPhase.Upload, ready, runtime });
  }

  dispose(): void {
    this.stopPolling();
    this.submitController?.abort();
    for (const role of [ImageRole.Person, ImageRole.Product]) {
      this.state.images[role]?.dispose();
    }
    this.listeners.clear();
  }

  private applyJob(job: JobDto): void {
    if (job.status === JobStatus.Succeeded) {
      this.stopPolling();
      this.patch({ phase: SessionPhase.Result, job, progress: this.estimator.complete(), error: null });
      return;
    }
    if (job.status === JobStatus.Failed) {
      this.fail(job.error ?? { code: "UNEXPECTED", message: "Генерация не удалась.", retryable: true });
      return;
    }

    this.patch({ job, progress: this.estimator.advance(Date.now(), job.status) });
    this.scheduler.schedule(job.pollAfterMs, () => void this.pollNow());
  }

  private fail(error: SerializedError): void {
    this.stopPolling();
    this.estimator.reset();
    this.patch({ phase: SessionPhase.Failure, error, progress: 0 });
  }

  private startTicker(): void {
    this.stopTicker();
    this.ticker = setInterval(() => {
      if (this.state.phase !== SessionPhase.Processing) {
        return;
      }
      const now = Date.now();
      this.patch({
        elapsedMs: now - this.startedAt,
        progress: this.estimator.advance(now, this.state.job?.status ?? JobStatus.Queued),
      });
    }, 250);
  }

  private stopTicker(): void {
    if (this.ticker !== null) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
  }

  private stopPolling(): void {
    this.scheduler.stop();
    this.stopTicker();
  }

  private patch(changes: Partial<SessionState>): void {
    this.state = { ...this.state, ...changes };
    for (const listener of this.listeners) {
      listener();
    }
  }
}
