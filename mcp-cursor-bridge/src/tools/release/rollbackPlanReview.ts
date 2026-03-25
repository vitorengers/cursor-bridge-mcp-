import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const RollbackPlanReviewInputSchema = {
  ...BaseContextSchema,
  rollout_plan: z.string(),
  rollback_plan: z.string(),
  dependencies: z.array(z.string()).default([])
};

export function registerRollbackPlanReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "rollback_plan_review",
    description: "Review rollback strategy quality and missing controls.",
    purpose:
      "Assess rollback feasibility, failure containment, and execution readiness under realistic incident conditions.",
    inputSchema: RollbackPlanReviewInputSchema
  });
}
