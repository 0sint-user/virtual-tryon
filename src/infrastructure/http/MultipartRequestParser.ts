import { AppError, PayloadTooLargeError, ValidationError } from "@/core/errors/AppError";
import { Result } from "@/core/result/Result";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ByteSize } from "@/core/values/ByteSize";

export class MultipartRequestParser {
  constructor(private readonly maxRequestSize: ByteSize) {}

  async parse(request: Request, fields: readonly string[]): Promise<Result<Map<string, BinaryAsset>, AppError>> {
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
    return Result.ok(assets);
  }

  readInteger(form: FormData, field: string): number | undefined {
    const raw = form.get(field);
    if (typeof raw !== "string") {
      return undefined;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
}
