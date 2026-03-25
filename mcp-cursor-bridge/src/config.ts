import { resolve } from "node:path";
import { BridgeConfig } from "./types.js";

function parseNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
}

function parseLogLevel(value?: string): BridgeConfig["logLevel"] {
  if (value === "debug" || value === "info" || value === "warn" || value === "error") {
    return value;
  }
  return "info";
}

function parseAllowedPaths(workspaceRoot: string): string[] {
  const raw = process.env.MCP_ALLOWED_PATHS;
  if (!raw) {
    return [workspaceRoot];
  }
  const parsed = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => resolve(item));
  return parsed.length ? parsed : [workspaceRoot];
}

export function loadConfig(): BridgeConfig {
  const workspaceRoot = process.env.MCP_WORKSPACE_ROOT
    ? resolve(process.env.MCP_WORKSPACE_ROOT)
    : process.cwd();

  return {
    serverName: process.env.MCP_SERVER_NAME ?? "mcp-cursor-bridge",
    serverVersion: process.env.MCP_SERVER_VERSION ?? "0.1.0",
    logLevel: parseLogLevel(process.env.MCP_LOG_LEVEL),
    workspaceRoot,
    allowedPaths: parseAllowedPaths(workspaceRoot),
    cursor: {
      command: process.env.CURSOR_AGENT_COMMAND ?? "agent",
      model: process.env.CURSOR_AGENT_MODEL || undefined,
      timeoutMs: parseNumber("CURSOR_AGENT_TIMEOUT_MS", 120000),
      maxRetries: parseNumber("CURSOR_AGENT_MAX_RETRIES", 1)
    },
    budgets: {
      defaultMs: parseNumber("MCP_DEFAULT_BUDGET_MS", 120000),
      defaultTokens: parseNumber("MCP_DEFAULT_BUDGET_TOKENS", 12000)
    }
  };
}
