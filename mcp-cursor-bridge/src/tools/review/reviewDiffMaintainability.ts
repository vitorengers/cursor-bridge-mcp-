import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ReviewDiffMaintainabilityInputSchema = {
  ...BaseContextSchema,
  diff: z.string(),
  conventions: z.array(z.string()).default([]),
  maintainability_focus: z.array(z.string()).default([])
};

export function registerReviewDiffMaintainabilityTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "review_diff_maintainability",
    description: "Review code diff for complexity and maintainability concerns.",
    purpose:
      "Review maintainability risk: complexity growth, readability debt, duplication, and long-term maintainability hazards.",
    inputSchema: ReviewDiffMaintainabilityInputSchema
  });
}
