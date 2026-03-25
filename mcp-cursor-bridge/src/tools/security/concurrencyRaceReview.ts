import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ConcurrencyRaceReviewInputSchema = {
  ...BaseContextSchema,
  diff: z.string(),
  runtime_model: z.string().optional(),
  shared_resources: z.array(z.string()).default([])
};

export function registerConcurrencyRaceReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "concurrency_race_review",
    description: "Inspect asynchronous/concurrent code for race conditions and deadlocks.",
    purpose:
      "Perform concurrency-focused analysis and propose deterministic testing strategies for race/deadlock risks.",
    inputSchema: ConcurrencyRaceReviewInputSchema
  });
}
