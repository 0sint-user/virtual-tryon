import { Result } from "../result/Result";
import { AppError } from "../errors/AppError";

export interface IValidationRule<T> {
  readonly name: string;
  evaluate<C extends T>(candidate: C): Result<C, AppError>;
}
