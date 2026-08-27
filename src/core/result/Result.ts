export abstract class Result<T, E extends Error = Error> {
  abstract isOk(): this is Ok<T, E>;

  abstract isErr(): this is Err<T, E>;

  abstract unwrap(): T;

  abstract unwrapErr(): E;

  abstract unwrapOr(fallback: T): T;

  abstract map<U>(transform: (value: T) => U): Result<U, E>;

  abstract mapErr<F extends Error>(transform: (error: E) => F): Result<T, F>;

  abstract andThen<U>(transform: (value: T) => Result<U, E>): Result<U, E>;

  abstract match<U>(handlers: { ok: (value: T) => U; err: (error: E) => U }): U;

  static ok<T, E extends Error = Error>(value: T): Result<T, E> {
    return new Ok<T, E>(value);
  }

  static err<T = never, E extends Error = Error>(error: E): Result<T, E> {
    return new Err<T, E>(error);
  }

  static async fromPromise<T, E extends Error>(
    promise: Promise<T>,
    onRejection: (cause: unknown) => E,
  ): Promise<Result<T, E>> {
    try {
      return Result.ok<T, E>(await promise);
    } catch (cause) {
      return Result.err<T, E>(onRejection(cause));
    }
  }
}

export class Ok<T, E extends Error = Error> extends Result<T, E> {
  constructor(private readonly value: T) {
    super();
  }

  isOk(): this is Ok<T, E> {
    return true;
  }

  isErr(): this is Err<T, E> {
    return false;
  }

  unwrap(): T {
    return this.value;
  }

  unwrapErr(): E {
    throw new TypeError("Called unwrapErr on an Ok result");
  }

  unwrapOr(): T {
    return this.value;
  }

  map<U>(transform: (value: T) => U): Result<U, E> {
    return Result.ok<U, E>(transform(this.value));
  }

  mapErr<F extends Error>(): Result<T, F> {
    return Result.ok<T, F>(this.value);
  }

  andThen<U>(transform: (value: T) => Result<U, E>): Result<U, E> {
    return transform(this.value);
  }

  match<U>(handlers: { ok: (value: T) => U; err: (error: E) => U }): U {
    return handlers.ok(this.value);
  }
}

export class Err<T, E extends Error = Error> extends Result<T, E> {
  constructor(private readonly error: E) {
    super();
  }

  isOk(): this is Ok<T, E> {
    return false;
  }

  isErr(): this is Err<T, E> {
    return true;
  }

  unwrap(): T {
    throw this.error;
  }

  unwrapErr(): E {
    return this.error;
  }

  unwrapOr(fallback: T): T {
    return fallback;
  }

  map<U>(): Result<U, E> {
    return Result.err<U, E>(this.error);
  }

  mapErr<F extends Error>(transform: (error: E) => F): Result<T, F> {
    return Result.err<T, F>(transform(this.error));
  }

  andThen<U>(): Result<U, E> {
    return Result.err<U, E>(this.error);
  }

  match<U>(handlers: { ok: (value: T) => U; err: (error: E) => U }): U {
    return handlers.err(this.error);
  }
}
