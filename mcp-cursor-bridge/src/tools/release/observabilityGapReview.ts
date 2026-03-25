import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ObservabilityGapReviewInputSchema = {
  ...BaseContextSchema,
  telemetry_plan: z.string(),
  changed_paths: z.array(z.string()).default([]),
  slo_context: z.string().optional()
};

export function registerObservabilityGapReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "observability_gap_review",
    description: "Find missing logs/metrics/traces and alerting gaps.",
    purpose:
      "Assess observability coverage for changed paths and propose concrete logging, metrics, tracing, and alerting improvements.",
    inputSchema: ObservabilityGapReviewInputSchema
  });
}
