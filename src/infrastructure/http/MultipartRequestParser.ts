import { AppError, PayloadTooLargeError, ValidationError } from "@/core/errors/AppError";
import { Result } from "@/core/result/Result";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ByteSize } from "@/core/values/ByteSize";

export class MultipartAssets {
  private constructor(private readonly assets: ReadonlyMap<string, BinaryAsset>) {}

  static from(assets: ReadonlyMap<string, BinaryAsset>): MultipartAssets {
    return new MultipartAssets(assets);
  }

  require(field: string): BinaryAsset {
    const asset = this.assets.get(field);
    if (!asset) {
      throw new ValidationError(`Не передан файл в поле "${field}".`, { field });
    }
    return asset;
  }
}

export class MultipartRequestParser {
  constructor(private readonly maxRequestSize: ByteSize) {}

  async parse(request: Request, fields: readonly string[]): Promise<Result<MultipartAssets, AppError>> {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("multipart/form-data")) {
      return Result.err(new ValidationError("Ожидается multipart/form-data.", { contentType }));
    }

    const declaredLength = Number.parseInt(request.headers.get("content-length") ?? "", 10);
    if (Number.isFinite(declaredLength) && ByteSize.fromBytes(declaredLength).isGreaterThan(this.maxRequestSize)) {
      return Result.err(
        new PayloadTooLargeError(`Запрос больше лимита ${this.maxRequestSize.format()}.`, { declaredLength }),
      );
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch (cause) {
      return Result.err(new ValidationError("Не удалось прочитать тело запроса.", { reason: String(cause) }));
    }

    const assets = new Map<string, BinaryAsset>();
    for (const field of fields) {
      const entry = form.get(field);
      if (!(entry instanceof File)) {
        return Result.err(new ValidationError(`Не передан файл в поле "${field}".`, { field }));
      }
      assets.set(field, await BinaryAsset.fromBlob(entry, entry.name || `${field}.jpg`));
    }
    return Result.ok(MultipartAssets.from(assets));
  }
}
