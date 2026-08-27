import { AppError } from "@/core/errors/AppError";
import { IValidationRule } from "@/core/ports/IValidationRule";
import { Result } from "@/core/result/Result";

export abstract class ValidationRule<T> implements IValidationRule<T> {
  abstract readonly name: string;

  protected abstract check(candidate: T): AppError | null;

  evaluate<C extends T>(candidate: C): Result<C, AppError> {
    const failure = this.check(candidate);
    return failure ? Result.err<C, AppError>(failure) : Result.ok<C, AppError>(candidate);
  }
}
