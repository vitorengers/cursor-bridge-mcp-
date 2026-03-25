interface RetryOptions {
  retries: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  isRetryable?: (error: unknown) => boolean;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function withRetry<T>(
  callback: (attempt: number) => Promise<T>,
  options: RetryOptions
): Promise<{ value: T; attempts: number }> {
  const retries = Math.max(0, options.retries);
  const baseDelayMs = options.baseDelayMs ?? 200;
  const maxDelayMs = options.maxDelayMs ?? 2000;
  let lastError: unknown;

  for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
    try {
      const value = await callback(attempt);
      return { value, attempts: attempt };
    } catch (error) {
      lastError = error;
      const retryable = options.isRetryable ? options.isRetryable(error) : true;
      const hasMoreAttempts = attempt <= retries;
      if (!retryable || !hasMoreAttempts) {
        break;
      }
      const exponential = baseDelayMs * 2 ** (attempt - 1);
      const withCeiling = Math.min(exponential, maxDelayMs);
      await delay(withCeiling);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Unknown retry error");
}
