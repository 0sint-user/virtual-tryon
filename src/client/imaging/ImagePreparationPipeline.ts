import { AppError, ImageDecodeError } from "@/core/errors/AppError";
import { ImageRole } from "@/core/entities/ImageRole";
import { Result } from "@/core/result/Result";
import { ByteSize } from "@/core/values/ByteSize";
import { ValidationPipeline } from "@/domain/validation/ValidationPipeline";
import { FileCandidate, ImageCandidate } from "@/domain/validation/ImageCandidate";
import { CanvasRenderer } from "./CanvasRenderer";
import { DecoderRegistry } from "./ImageDecoder";
import { ExifOrientationReader } from "./ExifOrientationReader";
import { JpegEncoder } from "./JpegEncoder";
import { OrientationTransform } from "./OrientationTransform";
import { PreparedImage } from "./PreparedImage";

export const PreparationStage = {
  Validating: "validating",
  Decoding: "decoding",
  Orienting: "orienting",
  Compressing: "compressing",
  Done: "done",
} as const;

export type PreparationStage = (typeof PreparationStage)[keyof typeof PreparationStage];

export interface PreparationLimits {
  readonly maxEdge: number;
  readonly targetSize: ByteSize;
}

export type PreparationObserver = (stage: PreparationStage) => void;

export class ImagePreparationPipeline {
  constructor(
    private readonly rules: ValidationPipeline<ImageCandidate>,
    private readonly limits: PreparationLimits,
    private readonly decoders: DecoderRegistry = new DecoderRegistry(),
    private readonly exif: ExifOrientationReader = new ExifOrientationReader(),
    private readonly renderer: CanvasRenderer = new CanvasRenderer(),
    private readonly encoder: JpegEncoder = new JpegEncoder(),
  ) {}

  async prepare(
    role: ImageRole,
    file: File,
    observe: PreparationObserver = () => {},
  ): Promise<Result<PreparedImage, AppError>> {
    const candidate = FileCandidate.from(file);

    observe(PreparationStage.Validating);
    const validation = this.rules.evaluate(candidate);
    if (validation.isErr()) {
      return Result.err(validation.unwrapErr());
    }

    try {
      observe(PreparationStage.Decoding);
      const decoder = this.decoders.resolve(candidate.mimeType);
      const decoded = await decoder.decode(file, candidate.mimeType);

      observe(PreparationStage.Orienting);
      const orientation = decoded.orientationAlreadyApplied
        ? OrientationTransform.identity()
        : await this.exif.read(file);

      const canvas = this.renderer.render(decoded, orientation, this.limits.maxEdge);
      decoded.dispose();

      observe(PreparationStage.Compressing);
      const encoded = await this.encoder.encode(canvas, this.limits.targetSize);
      this.renderer.release(canvas);

      observe(PreparationStage.Done);
      return Result.ok(
        PreparedImage.create({
          role,
          blob: encoded.blob,
          dimensions: encoded.dimensions,
          originalName: candidate.fileName,
          originalSize: candidate.size,
          originalMimeType: candidate.mimeType,
          quality: encoded.quality,
        }),
      );
    } catch (cause) {
      const error = AppError.wrap(cause);
      return Result.err(
        error instanceof ImageDecodeError
          ? error
          : new ImageDecodeError("Не удалось обработать фото на устройстве.", {}, { cause: error }),
      );
    }
  }
}
