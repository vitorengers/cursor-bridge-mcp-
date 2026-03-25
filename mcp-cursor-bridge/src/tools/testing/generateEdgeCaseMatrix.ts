import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const GenerateEdgeCaseMatrixInputSchema = {
  ...BaseContextSchema,
  feature_behavior: z.string(),
  constraints: z.array(z.string()).default([]),
  assumptions: z.array(z.string()).default([])
};

export function registerGenerateEdgeCaseMatrixTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "generate_edge_case_matrix",
    description: "Generate boundary and edge-case matrix for testing.",
    purpose:
      "Generate prioritized edge-case matrix suitable for immediate unit/integration test authoring.",
    inputSchema: GenerateEdgeCaseMatrixInputSchema
  });
}
