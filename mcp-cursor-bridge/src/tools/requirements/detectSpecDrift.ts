import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const DetectSpecDriftInputSchema = {
  ...BaseContextSchema,
  spec_snapshot: z.string(),
  implementation_summary: z.string(),
  adr_snapshot: z.string().optional()
};

export function registerDetectSpecDriftTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "detect_spec_drift",
    description: "Compare implementation intent against spec/ADR and report drift.",
    purpose:
      "Detect implementation drift versus specification and architecture records. Flag high-impact deviations and propose remediation options.",
    inputSchema: DetectSpecDriftInputSchema
  });
}
