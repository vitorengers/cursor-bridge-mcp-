import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerLlmReviewTool } from "../shared/llmRegistration.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const ReviewDiffCorrectnessInputSchema = {
  ...BaseContextSchema,
  diff: z.string(),
  intent: z.string(),
  invariants: z.array(z.string()).default([])
};

export function registerReviewDiffCorrectnessTool(server: McpServer, deps: ToolDependencies): void {
  registerLlmReviewTool({
    server,
    deps,
    name: "review_diff_correctness",
    description: "Review code diff for correctness regressions and logic defects.",
    purpose: "Review the diff for correctness, edge-case regressions, and broken invariants.",
    inputSchema: ReviewDiffCorrectnessInputSchema
  });
}
