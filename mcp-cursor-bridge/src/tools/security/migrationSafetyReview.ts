import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const MigrationSafetyReviewInputSchema = {
  ...BaseContextSchema,
  migration_plan: z.string(),
  schema_changes: z.string().optional(),
  rollback_plan: z.string().optional()
};

export function registerMigrationSafetyReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "migration_safety_review",
    description: "Review schema/data migration safety and rollback feasibility.",
    purpose:
      "Analyze migration safety including data loss risk, lock contention, ordering hazards, and rollback quality.",
    inputSchema: MigrationSafetyReviewInputSchema
  });
}
