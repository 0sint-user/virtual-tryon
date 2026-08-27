import { ValidationError } from "@/core/errors/AppError";
import { Result } from "@/core/result/Result";

export class AssetProxyPolicy {
  private static readonly allowedSuffixes: readonly string[] = [".fal.media", ".fal.ai", ".fal.run"];

  private static readonly allowedProtocols: readonly string[] = ["https:"];

  resolve(rawUrl: string | null): Result<URL, ValidationError> {
    if (!rawUrl) {
      return Result.err(new ValidationError("Не передан адрес изображения."));
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return Result.err(new ValidationError("Некорректный адрес изображения.", { rawUrl }));
    }

    if (!AssetProxyPolicy.allowedProtocols.includes(parsed.protocol)) {
      return Result.err(new ValidationError("Разрешены только https-адреса.", { protocol: parsed.protocol }));
    }

    const host = parsed.hostname.toLowerCase();
    const allowed = AssetProxyPolicy.allowedSuffixes.some(
      (suffix) => host.endsWith(suffix) || host === suffix.slice(1),
    );
    if (!allowed) {
      return Result.err(new ValidationError("Домен изображения не разрешён.", { host }));
    }
    return Result.ok(parsed);
  }
}
