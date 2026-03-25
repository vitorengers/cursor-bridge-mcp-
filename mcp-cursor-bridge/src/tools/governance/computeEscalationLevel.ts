import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { computeEscalation } from "../../policy/invocationRules.js";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ComputeEscalationInputSchema = {
  ...BaseContextSchema,
  confidence: z.number().min(0).max(1).optional(),
  unresolved_blocking_findings: z.number().int().min(0).default(0),
  round: z.number().int().min(1).default(1)
};

export function registerComputeEscalationLevelTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "compute_escalation_level",
    description: "Compute escalation level and approval requirements from policy rules.",
    inputSchema: ComputeEscalationInputSchema,
    handler: async (args) => {
      const decision = computeEscalation({
        riskLevel: args.risk_level,
        confidence: args.confidence,
        unresolvedBlockingFindings: args.unresolved_blocking_findings,
        round: args.round
      });

      const envelope = buildEnvelope({
        toolName: "compute_escalation_level",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 0.98,
        summary: `Escalation level ${decision.level} computed`,
        governancePayload: {
          allowed: decision.level < 3,
          reason: decision.reasons.join("; ") || "no escalation reason",
          next_step: decision.requiresHumanApproval ? "human_approval_required" : "continue_automation"
        },
        metadata: {
          escalation_level: decision.level,
          requires_human_approval: decision.requiresHumanApproval,
          reasons: decision.reasons
        }
      });

      return envelopeToMcpContent(envelope);
    }
  });
}
