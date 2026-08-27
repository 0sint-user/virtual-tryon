import { AppError } from "@/core/errors/AppError";
import { IValidationRule } from "@/core/ports/IValidationRule";
import { Result } from "@/core/result/Result";

export class ValidationPipeline<T> implements IValidationRule<T> {
  readonly name: string;

  private readonly rules: readonly IValidationRule<T>[];

  constructor(name: string, rules: readonly IValidationRule<T>[]) {
    this.name = name;
    this.rules = rules;
  }

  static of<T>(name: string, ...rules: IValidationRule<T>[]): ValidationPipeline<T> {
    return new ValidationPipeline<T>(name, rules);
  }

  extendedWith(...rules: IValidationRule<T>[]): ValidationPipeline<T> {
    return new ValidationPipeline<T>(this.name, [...this.rules, ...rules]);
  }

  evaluate<C extends T>(candidate: C): Result<C, AppError> {
    for (const rule of this.rules) {
      const outcome = rule.evaluate(candidate);
      if (outcome.isErr()) {
        return Result.err<C, AppError>(outcome.unwrapErr());
      }
    }
    return Result.ok<C, AppError>(candidate);
  }

  collectFailures(candidate: T): readonly AppError[] {
    return this.rules
      .map((rule) => rule.evaluate(candidate))
      .filter((outcome) => outcome.isErr())
      .map((outcome) => outcome.unwrapErr());
  }
}
