import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmDecisionTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ScoreArchitectureOptionsInputSchema = {
  ...BaseContextSchema,
  options: z.array(z.object({ id: z.string(), description: z.string() })).min(2),
  rubric: z
    .array(
      z.object({
        criterion: z.string(),
        weight: z.number().min(0).max(1)
      })
    )
    .min(1),
  constraints: z.array(z.string()).default([])
};

export function registerScoreArchitectureOptionsTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmDecisionTool({
    server,
    deps,
    name: "score_architecture_options",
    description: "Score multiple architecture options and recommend one with trade-offs.",
    purpose:
      "Score architecture options using the provided weighted rubric, choose the most suitable option, and explain trade-offs and residual risk.",
    inputSchema: ScoreArchitectureOptionsInputSchema
  });
}
