import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { Finding } from "../../types.js";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const FindingInputSchema = z.object({
  id: z.string(),
  severity: z.enum(["info", "low", "medium", "high", "critical"]),
  category: z.string(),
  file: z.string().optional(),
  line_start: z.number().int().positive().optional(),
  line_end: z.number().int().positive().optional(),
  evidence: z.string(),
  recommendation: z.string(),
  blocking: z.boolean(),
  confidence: z.number().min(0).max(1)
});

const AggregateFindingsInputSchema = {
  ...BaseContextSchema,
  findings: z.array(FindingInputSchema).default([])
};

function dedupeFindings(findings: Finding[]): Finding[] {
  const map = new Map<string, Finding>();
  for (const finding of findings) {
    const key = `${finding.category}:${finding.file ?? ""}:${finding.line_start ?? ""}:${finding.recommendation}`;
    const existing = map.get(key);
    if (!existing || finding.confidence > existing.confidence) {
      map.set(key, finding);
    }
  }
  return [...map.values()];
}

export function registerAggregateFindingsTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "aggregate_findings",
    description: "Deduplicate and prioritize findings from multiple tools or model perspectives.",
    inputSchema: AggregateFindingsInputSchema,
    handler: async (args) => {
      const deduped = dedupeFindings(args.findings);
      const ordered = deduped.sort((a, b) => {
        const severityOrder = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
        return severityOrder[b.severity] - severityOrder[a.severity] || b.confidence - a.confidence;
      });

      const envelope = buildEnvelope({
        toolName: "aggregate_findings",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 0.95,
        summary: `Aggregated ${args.findings.length} findings into ${ordered.length} unique findings.`,
        findings: ordered,
        metadata: {
          input_count: args.findings.length,
          deduped_count: ordered.length
        }
      });

      return envelopeToMcpContent(envelope);
    }
  });
}
