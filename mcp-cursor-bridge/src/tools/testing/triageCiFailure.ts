import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const TriageCiFailureInputSchema = {
  ...BaseContextSchema,
  ci_logs: z.string(),
  recent_diff: z.string().optional(),
  environment: z.string().optional()
};

export function registerTriageCiFailureTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "triage_ci_failure",
    description: "Triage CI failures and suggest likely root causes and next diagnostics.",
    purpose:
      "Analyze CI failure logs with recent changes and return ranked root-cause hypotheses with next diagnostic actions.",
    inputSchema: TriageCiFailureInputSchema
  });
}
