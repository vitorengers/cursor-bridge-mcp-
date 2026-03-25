import { spawn } from "node:child_process";
import { CursorRunRequest, CursorRunResult, Logger, Metrics } from "../types.js";
import { withRetry } from "./timeoutAndRetry.js";

interface RunnerConfig {
  command: string;
  defaultModel?: string;
  defaultTimeoutMs: number;
  defaultRetries: number;
  defaultWorkingDirectory: string;
}

function parseJson(text: string): unknown | undefined {
  const trimmed = text.trim();
  if (!trimmed) {
    return undefined;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    // Try to extract first JSON object for tolerant parsing.
    const firstCurly = trimmed.indexOf("{");
    const lastCurly = trimmed.lastIndexOf("}");
    if (firstCurly >= 0 && lastCurly > firstCurly) {
      const maybeJson = trimmed.slice(firstCurly, lastCurly + 1);
      try {
        return JSON.parse(maybeJson);
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

export class CursorCliRunner {
  constructor(
    private readonly config: RunnerConfig,
    private readonly logger: Logger,
    private readonly metrics: Metrics
  ) {}

  async run(request: CursorRunRequest): Promise<CursorRunResult> {
    const timeoutMs = request.timeoutMs ?? this.config.defaultTimeoutMs;
    const retries = request.retries ?? this.config.defaultRetries;
    const startedAt = Date.now();

    try {
      const { value, attempts } = await withRetry(
        async () => this.runOnce(request, timeoutMs),
        {
          retries,
          isRetryable: (error) => {
            if (!(error instanceof Error)) {
              return false;
            }
            return !error.message.includes("ENOENT");
          }
        }
      );

      value.attempts = attempts;
      this.metrics.increment("cursor_runner_success_total");
      this.metrics.observe("cursor_runner_duration_ms", value.durationMs);
      return value;
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      this.metrics.increment("cursor_runner_failure_total");
      this.metrics.observe("cursor_runner_duration_ms", durationMs);
      const message = error instanceof Error ? error.message : "Unknown runner failure";
      this.logger.error("Cursor CLI runner failed", { message, durationMs });
      return {
        ok: false,
        exitCode: null,
        durationMs,
        stdout: "",
        stderr: message,
        attempts: retries + 1,
        errorMessage: message
      };
    }
  }

  private runOnce(request: CursorRunRequest, timeoutMs: number): Promise<CursorRunResult> {
    return new Promise((resolve, reject) => {
      const args: string[] = ["-p", request.prompt, "--output-format", "json", "--trust"];
      const model = request.model ?? this.config.defaultModel;
      if (model) {
        args.push("--model", model);
      }

      const cwd = request.workingDirectory ?? this.config.defaultWorkingDirectory;
      const child = spawn(this.config.command, args, {
        cwd,
        env: process.env
      });

      let stdout = "";
      let stderr = "";
      let finished = false;
      const startedAt = Date.now();

      const killTimer = setTimeout(() => {
        if (finished) {
          return;
        }
        stderr += `\nTimed out after ${timeoutMs}ms`;
        child.kill("SIGTERM");
        setTimeout(() => {
          if (!finished) {
            child.kill("SIGKILL");
          }
        }, 1000);
      }, timeoutMs);

      child.stdout.on("data", (chunk: Buffer | string) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk: Buffer | string) => {
        stderr += chunk.toString();
      });

      child.on("error", (error) => {
        clearTimeout(killTimer);
        if (finished) {
          return;
        }
        finished = true;
        reject(error);
      });

      child.on("close", (exitCode) => {
        clearTimeout(killTimer);
        if (finished) {
          return;
        }
        finished = true;
        const durationMs = Date.now() - startedAt;
        const parsedJson = parseJson(stdout);
        const ok = exitCode === 0;
        const result: CursorRunResult = {
          ok,
          exitCode,
          durationMs,
          stdout,
          stderr,
          parsedJson,
          attempts: 1,
          ...(ok ? {} : { errorMessage: stderr || `agent exited with ${String(exitCode)}` })
        };

        if (!ok) {
          reject(new Error(result.errorMessage));
          return;
        }
        resolve(result);
      });
    });
  }
}
