import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const LogKpiEventInputSchema = {
  ...BaseContextSchema,
  event_name: z.string(),
  event_value: z.number().optional(),
  tags: z.record(z.string()).optional(),
  metadata: z.record(z.unknown()).optional()
};

export function registerLogKpiEventTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "log_kpi_event",
    description: "Record KPI telemetry event for performance and quality tracking.",
    inputSchema: LogKpiEventInputSchema,
    handler: async (args) => {
      deps.metrics.increment(`kpi_event_${args.event_name}_total`);
      if (typeof args.event_value === "number") {
        deps.metrics.observe(`kpi_event_${args.event_name}_value`, args.event_value);
      }
      deps.logger.info("KPI event recorded", {
        task_id: args.task_id,
        git_sha: args.git_sha,
        event_name: args.event_name,
        event_value: args.event_value,
        tags: args.tags
      });

      const envelope = buildEnvelope({
        toolName: "log_kpi_event",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 1,
        summary: `KPI event '${args.event_name}' logged.`,
        metadata: {
          event_name: args.event_name,
          event_value: args.event_value,
          tags: args.tags ?? {},
          metadata: args.metadata ?? {}
        }
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
