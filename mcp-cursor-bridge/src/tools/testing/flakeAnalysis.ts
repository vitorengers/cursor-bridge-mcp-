import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const FlakeAnalysisInputSchema = {
  ...BaseContextSchema,
  flaky_history: z.string(),
  test_environment: z.string().optional(),
  related_changes: z.string().optional()
};

export function registerFlakeAnalysisTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "flake_analysis",
    description: "Analyze flaky test patterns and propose stabilization strategies.",
    purpose:
      "Identify flake patterns, likely root causes, and practical hardening strategies with confidence levels.",
    inputSchema: FlakeAnalysisInputSchema
  });
}
