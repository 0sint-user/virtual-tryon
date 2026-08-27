import { SerializedError } from "../errors/AppError";
import { GeneratedImage } from "./GeneratedImage";
import { JobStatus, JobStatusPolicy } from "./JobStatus";

interface TryOnJobState {
  readonly id: string;
  readonly status: JobStatus;
  readonly queuePosition: number | null;
  readonly images: readonly GeneratedImage[];
  readonly error: SerializedError | null;
}

export class TryOnJob {
  private constructor(private readonly state: TryOnJobState) {}

  static queued(id: string, queuePosition: number | null = null): TryOnJob {
    return new TryOnJob({ id, status: JobStatus.Queued, queuePosition, images: [], error: null });
  }

  static running(id: string): TryOnJob {
    return new TryOnJob({ id, status: JobStatus.Running, queuePosition: null, images: [], error: null });
  }

  static succeeded(id: string, images: readonly GeneratedImage[]): TryOnJob {
    return new TryOnJob({ id, status: JobStatus.Succeeded, queuePosition: null, images, error: null });
  }

  static failed(id: string, error: SerializedError): TryOnJob {
    return new TryOnJob({ id, status: JobStatus.Failed, queuePosition: null, images: [], error });
  }

  get id(): string {
    return this.state.id;
  }

  get status(): JobStatus {
    return this.state.status;
  }

  get queuePosition(): number | null {
    return this.state.queuePosition;
  }

  get images(): readonly GeneratedImage[] {
    return this.state.images;
  }

  get error(): SerializedError | null {
    return this.state.error;
  }

  get isTerminal(): boolean {
    return JobStatusPolicy.isTerminal(this.state.status);
  }

  get isSucceeded(): boolean {
    return this.state.status === JobStatus.Succeeded;
  }

  get primaryImage(): GeneratedImage | null {
    return this.state.images[0] ?? null;
  }

  toJSON() {
    return {
      id: this.state.id,
      status: this.state.status,
      queuePosition: this.state.queuePosition,
      images: this.state.images.map((image) => image.toJSON()),
      error: this.state.error,
    };
  }
}
