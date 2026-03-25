import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const SecurityReviewInputSchema = {
  ...BaseContextSchema,
  diff: z.string(),
  threat_context: z.string(),
  data_sensitivity: z.string().optional()
};

export function registerSecurityReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "security_review",
    description: "Perform security-focused diff review with exploitability analysis.",
    purpose:
      "Perform strict security review, including exploitability, impact, and mitigation recommendations.",
    inputSchema: SecurityReviewInputSchema
  });
}
