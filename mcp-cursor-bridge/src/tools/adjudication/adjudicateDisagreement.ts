import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmDecisionTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const AdjudicateDisagreementInputSchema = {
  ...BaseContextSchema,
  perspective_a_findings: z.string(),
  perspective_b_findings: z.string(),
  escalation_policy: z.string().optional()
};

export function registerAdjudicateDisagreementTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmDecisionTool({
    server,
    deps,
    name: "adjudicate_disagreement",
    description: "Resolve conflicting findings and determine escalation path.",
    purpose:
      "Resolve disagreement between two model perspectives and produce explicit tie-break with escalation recommendation.",
    inputSchema: AdjudicateDisagreementInputSchema
  });
}
