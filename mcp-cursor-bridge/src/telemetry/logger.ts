import { Logger } from "../types.js";

type LogLevel = "debug" | "info" | "warn" | "error";

const ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

function shouldLog(current: LogLevel, required: LogLevel): boolean {
  return ORDER[current] <= ORDER[required];
}

function write(level: LogLevel, message: string, data?: Record<string, unknown>): void {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(data ? { data } : {})
  };
  process.stderr.write(`${JSON.stringify(payload)}\n`);
}

export class JsonLogger implements Logger {
  constructor(private readonly level: LogLevel) {}

  debug(message: string, data?: Record<string, unknown>): void {
    if (shouldLog(this.level, "debug")) {
      write("debug", message, data);
    }
  }

  info(message: string, data?: Record<string, unknown>): void {
    if (shouldLog(this.level, "info")) {
      write("info", message, data);
    }
  }

  warn(message: string, data?: Record<string, unknown>): void {
    if (shouldLog(this.level, "warn")) {
      write("warn", message, data);
    }
  }

  error(message: string, data?: Record<string, unknown>): void {
    if (shouldLog(this.level, "error")) {
      write("error", message, data);
    }
  }
}
