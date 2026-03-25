import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmDecisionTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const AdjudicateOptionsInputSchema = {
  ...BaseContextSchema,
  option_a: z.string(),
  option_b: z.string(),
  constraints: z.array(z.string()).default([]),
  rubric: z.array(z.string()).default([])
};

export function registerAdjudicateOptionsTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmDecisionTool({
    server,
    deps,
    name: "adjudicate_options",
    description: "Choose between alternatives using explicit constraints and rubric.",
    purpose:
      "Adjudicate between candidate options with explicit reasoning, weighted trade-offs, and residual risk reporting.",
    inputSchema: AdjudicateOptionsInputSchema
  });
}
