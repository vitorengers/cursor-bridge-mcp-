import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const TestPlanCritiqueInputSchema = {
  ...BaseContextSchema,
  behavior_summary: z.string(),
  existing_tests: z.string(),
  changed_files: z.array(z.string()).default([])
};

export function registerTestPlanCritiqueTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "test_plan_critique",
    description: "Identify missing and weak test scenarios for changed behavior.",
    purpose:
      "Critique test strategy coverage for changed behavior and return prioritized missing test scenarios.",
    inputSchema: TestPlanCritiqueInputSchema
  });
}
