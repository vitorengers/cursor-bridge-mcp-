export type RiskLevel = "low" | "medium" | "high" | "critical";

export type Severity = "info" | "low" | "medium" | "high" | "critical";

export interface Finding {
  id: string;
  severity: Severity;
  category: string;
  file?: string;
  line_start?: number;
  line_end?: number;
  evidence: string;
  recommendation: string;
  blocking: boolean;
  confidence: number;
}

export interface DecisionPayload {
  decision: string;
  rationale: string;
  alternatives_considered: string[];
  residual_risks: string[];
}

export interface GovernancePayload {
  allowed: boolean;
  reason: string;
  next_step: string;
}

export interface ToolEnvelope {
  tool_name: string;
  task_id: string;
  git_sha: string;
  risk_level: RiskLevel;
  confidence: number;
  summary: string;
  findings?: Finding[];
  decision_payload?: DecisionPayload;
  governance_payload?: GovernancePayload;
  metadata?: Record<string, unknown>;
}

export interface CursorRunRequest {
  prompt: string;
  model?: string;
  timeoutMs?: number;
  retries?: number;
  workingDirectory?: string;
}

export interface CursorRunResult {
  ok: boolean;
  exitCode: number | null;
  durationMs: number;
  stdout: string;
  stderr: string;
  parsedJson?: unknown;
  attempts: number;
  errorMessage?: string;
}

export interface Logger {
  debug(message: string, data?: Record<string, unknown>): void;
  info(message: string, data?: Record<string, unknown>): void;
  warn(message: string, data?: Record<string, unknown>): void;
  error(message: string, data?: Record<string, unknown>): void;
}

export interface Metrics {
  increment(counter: string, delta?: number): void;
  observe(timer: string, value: number): void;
  snapshot(): Record<string, unknown>;
}

export interface BridgeConfig {
  serverName: string;
  serverVersion: string;
  logLevel: "debug" | "info" | "warn" | "error";
  workspaceRoot: string;
  allowedPaths: string[];
  cursor: {
    command: string;
    model?: string;
    timeoutMs: number;
    maxRetries: number;
  };
  budgets: {
    defaultMs: number;
    defaultTokens: number;
  };
}

export interface ToolRuntimeContext {
  config: BridgeConfig;
  logger: Logger;
  metrics: Metrics;
}
