import { Metrics } from "../types.js";

export class InMemoryMetrics implements Metrics {
  private readonly counters = new Map<string, number>();
  private readonly timers = new Map<string, number[]>();

  increment(counter: string, delta = 1): void {
    const current = this.counters.get(counter) ?? 0;
    this.counters.set(counter, current + delta);
  }

  observe(timer: string, value: number): void {
    const bucket = this.timers.get(timer) ?? [];
    bucket.push(value);
    this.timers.set(timer, bucket);
  }

  snapshot(): Record<string, unknown> {
    const timerSummary: Record<string, { count: number; min: number; max: number; avg: number }> = {};

    for (const [name, values] of this.timers.entries()) {
      if (!values.length) {
        timerSummary[name] = { count: 0, min: 0, max: 0, avg: 0 };
        continue;
      }
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((acc, item) => acc + item, 0) / values.length;
      timerSummary[name] = {
        count: values.length,
        min,
        max,
        avg: Number(avg.toFixed(2))
      };
    }

    return {
      counters: Object.fromEntries(this.counters.entries()),
      timers: timerSummary
    };
  }
}
