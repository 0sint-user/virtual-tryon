import { ILogger, LogLevel } from "@/core/ports/ILogger";

export class ConsoleLogger implements ILogger {
  private static readonly severity: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

  constructor(
    private readonly scope: string = "app",
    private readonly minimumLevel: LogLevel = "info",
  ) {}

  debug(message: string, context?: Record<string, unknown>): void {
    this.write("debug", message, context);
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.write("info", message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.write("warn", message, context);
  }

  error(message: string, context?: Record<string, unknown>): void {
    this.write("error", message, context);
  }

  child(scope: string): ILogger {
    return new ConsoleLogger(`${this.scope}:${scope}`, this.minimumLevel);
  }

  private write(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    if (ConsoleLogger.severity[level] < ConsoleLogger.severity[this.minimumLevel]) {
      return;
    }
    const line = `[${this.scope}] ${message}`;
    const sink = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
    if (context && Object.keys(context).length > 0) {
      sink(line, context);
      return;
    }
    sink(line);
  }
}

export class SilentLogger implements ILogger {
  debug(): void {}
  info(): void {}
  warn(): void {}
  error(): void {}
  child(): ILogger {
    return this;
  }
}
