import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scoreRisk } from "../../policy/riskScoring.js";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const RiskSignalExtractInputSchema = {
  ...BaseContextSchema,
  changed_files: z.array(z.string()).default([]),
  labels: z.array(z.string()).optional(),
  diff_stats: z
    .object({
      filesChanged: z.number().int().min(0).default(0),
      linesAdded: z.number().int().min(0).default(0),
      linesDeleted: z.number().int().min(0).default(0)
    })
    .default({ filesChanged: 0, linesAdded: 0, linesDeleted: 0 }),
  has_public_api_change: z.boolean().optional(),
  repeated_fix_loop_count: z.number().int().min(0).optional(),
  self_reported_confidence: z.number().min(0).max(1).optional()
};

export function registerRiskSignalExtractTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "risk_signal_extract",
    description: "Compute weighted risk signals and escalation recommendation.",
    inputSchema: RiskSignalExtractInputSchema,
    handler: async (args) => {
      const risk = scoreRisk({
        changedFiles: args.changed_files,
        labels: args.labels,
        diffStats: args.diff_stats,
        hasPublicApiChange: args.has_public_api_change,
        repeatedFixLoopCount: args.repeated_fix_loop_count,
        selfReportedConfidence: args.self_reported_confidence
      });

      const envelope = buildEnvelope({
        toolName: "risk_signal_extract",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: risk.level,
        confidence: 0.95,
        summary: `Risk score ${risk.score} (${risk.level})`,
        metadata: {
          risk_score: risk.score,
          risk_factors: risk.factors
        }
      });

      return envelopeToMcpContent(envelope);
    }
  });
}
