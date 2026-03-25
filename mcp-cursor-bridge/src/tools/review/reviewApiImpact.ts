import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ReviewApiImpactInputSchema = {
  ...BaseContextSchema,
  api_diff: z.string(),
  downstream_consumers: z.array(z.string()).default([]),
  compatibility_targets: z.array(z.string()).default([])
};

export function registerReviewApiImpactTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "review_api_impact",
    description: "Assess API compatibility risk and migration impact.",
    purpose:
      "Analyze API changes for backward compatibility, migration complexity, and semver implications.",
    inputSchema: ReviewApiImpactInputSchema
  });
}
