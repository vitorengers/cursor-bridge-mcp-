import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ChallengeRequirementsInputSchema = {
  ...BaseContextSchema,
  specification: z.string(),
  constraints: z.array(z.string()).default([]),
  domain: z.string().optional()
};

export function registerChallengeRequirementsTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "challenge_requirements",
    description: "Find ambiguity, hidden assumptions, and missing acceptance criteria.",
    purpose:
      "Act as an adversarial reviewer of requirements. Identify ambiguity, contradictions, missing acceptance criteria, and propose concrete acceptance tests.",
    inputSchema: ChallengeRequirementsInputSchema
  });
}
