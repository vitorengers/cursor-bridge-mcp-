import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ScoreReviewOutcomeInputSchema = {
  ...BaseContextSchema,
  pre_merge_findings_total: z.number().int().min(0),
  post_merge_incidents_total: z.number().int().min(0),
  true_positive_findings: z.number().int().min(0).default(0),
  false_positive_findings: z.number().int().min(0).default(0),
  false_negative_incidents: z.number().int().min(0).default(0)
};

function safeRatio(numerator: number, denominator: number): number {
  if (denominator <= 0) {
    return 0;
  }
  return Number((numerator / denominator).toFixed(4));
}

export function registerScoreReviewOutcomeTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "score_review_outcome",
    description: "Compute quality proxies for reviewer precision, recall, and miss rate.",
    inputSchema: ScoreReviewOutcomeInputSchema,
    handler: async (args) => {
      const precision = safeRatio(args.true_positive_findings, args.true_positive_findings + args.false_positive_findings);
      const recall = safeRatio(args.true_positive_findings, args.true_positive_findings + args.false_negative_incidents);
      const missRate = safeRatio(args.false_negative_incidents, args.post_merge_incidents_total || 1);

      const envelope = buildEnvelope({
        toolName: "score_review_outcome",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 0.9,
        summary: "Review outcome scoring completed.",
        metadata: {
          precision,
          recall,
          miss_rate: missRate,
          inputs: args
        }
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
