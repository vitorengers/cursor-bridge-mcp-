import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmGovernanceTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ReleaseReadinessReviewInputSchema = {
  ...BaseContextSchema,
  release_plan: z.string(),
  diff_summary: z.string(),
  risk_profile: z.string().optional()
};

export function registerReleaseReadinessReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmGovernanceTool({
    server,
    deps,
    name: "release_readiness_review",
    description: "Evaluate release readiness and return go/no-go governance payload.",
    purpose:
      "Review release readiness for operational risk, rollout controls, and required safeguards, then return go/no-go guidance.",
    inputSchema: ReleaseReadinessReviewInputSchema
  });
}
