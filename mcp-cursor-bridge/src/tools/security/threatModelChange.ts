import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ThreatModelChangeInputSchema = {
  ...BaseContextSchema,
  component_changes: z.array(z.string()).default([]),
  trust_boundaries: z.array(z.string()).default([]),
  assets: z.array(z.string()).default([])
};

export function registerThreatModelChangeTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "threat_model_change",
    description: "Assess threat model deltas caused by current change.",
    purpose:
      "Update threat model assumptions for this change and identify control gaps introduced by new trust boundaries.",
    inputSchema: ThreatModelChangeInputSchema
  });
}
