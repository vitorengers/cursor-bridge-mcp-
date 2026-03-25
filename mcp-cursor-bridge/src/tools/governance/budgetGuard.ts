import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";

const BudgetGuardInputSchema = {
  ...BaseContextSchema,
  budget_ms: z.number().int().positive().optional(),
  budget_tokens: z.number().int().positive().optional(),
  estimated_ms: z.number().int().min(0),
  estimated_tokens: z.number().int().min(0),
  planned_calls: z.array(z.string()).default([])
};

export function registerBudgetGuardTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "budget_guard",
    description: "Allow, deny, or defer tool execution based on latency and token budgets.",
    inputSchema: BudgetGuardInputSchema,
    handler: async (args) => {
      const budgetMs = args.budget_ms ?? deps.config.budgets.defaultMs;
      const budgetTokens = args.budget_tokens ?? deps.config.budgets.defaultTokens;
      const msExceeded = args.estimated_ms > budgetMs;
      const tokenExceeded = args.estimated_tokens > budgetTokens;
      const allowed = !msExceeded && !tokenExceeded;

      const reasonParts: string[] = [];
      if (msExceeded) {
        reasonParts.push(`estimated_ms=${args.estimated_ms} exceeds budget_ms=${budgetMs}`);
      }
      if (tokenExceeded) {
        reasonParts.push(`estimated_tokens=${args.estimated_tokens} exceeds budget_tokens=${budgetTokens}`);
      }
      if (!reasonParts.length) {
        reasonParts.push("within configured budget");
      }

      const envelope = buildEnvelope({
        toolName: "budget_guard",
        taskId: args.task_id,
        gitSha: args.git_sha,
        riskLevel: args.risk_level,
        confidence: 0.97,
        summary: allowed ? "Budget guard approved execution." : "Budget guard denied execution.",
        governancePayload: {
          allowed,
          reason: reasonParts.join("; "),
          next_step: allowed ? "execute_planned_calls" : "reduce_scope_or_require_override"
        },
        metadata: {
          planned_calls: args.planned_calls,
          estimated_ms: args.estimated_ms,
          estimated_tokens: args.estimated_tokens,
          budget_ms: budgetMs,
          budget_tokens: budgetTokens
        }
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
