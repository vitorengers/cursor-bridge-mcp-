import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const StopLoopDecisionInputSchema = {
  ...BaseContextSchema,
  round: z.number().int().min(1).default(1),
  max_rounds: z.number().int().min(1).default(3),
  unresolved_blockers: z.number().int().min(0).default(0),
  confidence_trend: z.array(z.number().min(0).max(1)).default([])
};

function decideNextStep(args: z.infer<z.ZodObject<typeof StopLoopDecisionInputSchema>>) {
  if (args.unresolved_blockers > 0 && args.round >= args.max_rounds) {
    return {
      allowed: false,
      reason: "max rounds reached with unresolved blockers",
      next_step: "escalate_to_human"
    };
  }
  if (args.round >= args.max_rounds) {
    return {
      allowed: false,
      reason: "max rounds reached",
      next_step: "stop_loop_and_summarize"
    };
  }

  if (args.confidence_trend.length >= 2) {
    const latest = args.confidence_trend.at(-1) ?? 0;
    const prev = args.confidence_trend.at(-2) ?? 0;
    if (latest < prev && args.unresolved_blockers > 0) {
      return {
        allowed: false,
        reason: "confidence trend is degrading with blockers unresolved",
        next_step: "escalate_to_human"
      };
    }
  }

  return {
    allowed: true,
    reason: "within bounded loop policy",
    next_step: "continue_iteration"
  };
}

export function registerStopLoopDecisionTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "stop_loop_decision",
    description: "Decide whether to continue, stop, or escalate bounded critique loops.",
    inputSchema: StopLoopDecisionInputSchema,
    handler: async (args) => {
      const decision = decideNextStep(args);
      const envelope = buildEnvelope({
        toolName: "stop_loop_decision",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 0.96,
        summary: `Loop policy decision: ${decision.next_step}`,
        governancePayload: decision,
        metadata: {
          round: args.round,
          max_rounds: args.max_rounds,
          unresolved_blockers: args.unresolved_blockers,
          confidence_trend: args.confidence_trend
        }
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
