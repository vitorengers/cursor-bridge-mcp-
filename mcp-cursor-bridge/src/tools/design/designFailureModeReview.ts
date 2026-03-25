import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const DesignFailureModeInputSchema = {
  ...BaseContextSchema,
  architecture_description: z.string(),
  dependencies: z.array(z.string()).default([]),
  operational_constraints: z.array(z.string()).default([])
};

export function registerDesignFailureModeReviewTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "design_failure_mode_review",
    description: "Identify design-level failure modes and mitigation strategies.",
    purpose:
      "Perform failure-mode design review, including blast radius analysis and mitigation checks for reliability and operability.",
    inputSchema: DesignFailureModeInputSchema
  });
}
