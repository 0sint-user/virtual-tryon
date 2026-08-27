import { AppError, PayloadTooLargeError, ValidationError } from "@/core/errors/AppError";
import { ImageRole, ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { TryOnJob } from "@/core/entities/TryOnJob";
import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { ILogger } from "@/core/ports/ILogger";
import { ITryOnProvider } from "@/core/ports/ITryOnProvider";
import { Result } from "@/core/result/Result";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ByteSize } from "@/core/values/ByteSize";
import { ValidationPipeline } from "@/domain/validation/ValidationPipeline";
import { JobPolicyConfig, UploadLimits } from "@/infrastructure/config/AppConfig";

export interface SubmitTryOnInput {
  readonly person: BinaryAsset;
  readonly product: BinaryAsset;
  readonly variants?: number;
  readonly signal?: AbortSignal;
}

export class SubmitTryOnUseCase {
  constructor(
    private readonly provider: ITryOnProvider,
    private readonly uploader: IAssetUploader,
    private readonly assetRules: ValidationPipeline<BinaryAsset>,
    private readonly limits: UploadLimits,
    private readonly jobPolicy: JobPolicyConfig,
    private readonly logger: ILogger,
  ) {}

  async execute(input: SubmitTryOnInput): Promise<Result<TryOnJob, AppError>> {
    const validation = this.validate(input);
    if (validation.isErr()) {
      return Result.err(validation.unwrapErr());
    }

    try {
      const [personUrl, productUrl] = await Promise.all([
        this.uploader.upload(input.person, input.signal),
        this.uploader.upload(input.product, input.signal),
      ]);

      const job = await this.provider.submit(
        {
          personImageUrl: personUrl,
          productImageUrl: productUrl,
          variants: this.resolveVariants(input.variants),
        },
        input.signal,
      );

      this.logger.info("Примерка запущена", { jobId: job.id, provider: this.provider.name });
      return Result.ok(job);
    } catch (cause) {
      const error = AppError.wrap(cause);
      this.logger.error("Не удалось запустить примерку", { code: error.code, message: error.message });
      return Result.err(error);
    }
  }

  private validate(input: SubmitTryOnInput): Result<SubmitTryOnInput, AppError> {
    const entries: readonly [ImageRole, BinaryAsset][] = [
      [ImageRole.Person, input.person],
      [ImageRole.Product, input.product],
    ];

    for (const [role, asset] of entries) {
      const outcome = this.assetRules.evaluate(asset);
      if (outcome.isErr()) {
        const failure = outcome.unwrapErr();
        return Result.err(
          new ValidationError(`${ImageRoleDescriptor.label(role)}: ${failure.message}`, {
            role,
            cause: failure.toJSON(),
          }),
        );
      }
    }

    const total: ByteSize = input.person.size.plus(input.product.size);
    if (total.isGreaterThan(this.limits.maxRequestSize)) {
      return Result.err(
        new PayloadTooLargeError(
          `Суммарный размер ${total.format()} превышает лимит ${this.limits.maxRequestSize.format()}.`,
          { totalBytes: total.bytes },
        ),
      );
    }
    return Result.ok(input);
  }

  private resolveVariants(requested: number | undefined): number {
    if (requested === undefined) {
      return this.jobPolicy.variants;
    }
    return Math.min(4, Math.max(1, Math.trunc(requested)));
  }
}
