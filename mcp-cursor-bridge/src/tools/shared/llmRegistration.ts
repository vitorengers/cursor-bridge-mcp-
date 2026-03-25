import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { envelopeToMcpContent } from "./envelope.js";
import { executeLlmBackedTool } from "./llmTool.js";
import { LlmDecisionOutputSchema, LlmGovernanceOutputSchema, LlmReviewOutputSchema } from "./llmSchemas.js";
import { registerTool } from "./register.js";
import { ToolDependencies } from "./toolDeps.js";

interface CommonLlmRegistration<TShape extends z.ZodRawShape> {
  server: McpServer;
  deps: ToolDependencies;
  name: string;
  description: string;
  purpose: string;
  inputSchema: TShape;
}

export function registerLlmReviewTool<TShape extends z.ZodRawShape>(registration: CommonLlmRegistration<TShape>): void {
  registerTool({
    server: registration.server,
    deps: registration.deps,
    name: registration.name,
    description: registration.description,
    inputSchema: registration.inputSchema,
    handler: async (args, deps) => {
      const envelope = await executeLlmBackedTool({
        toolName: registration.name,
        purpose: registration.purpose,
        argsSchema: z.object(registration.inputSchema),
        outputSchema: LlmReviewOutputSchema,
        args,
        deps
      });
      return envelopeToMcpContent(envelope);
    }
  });
}

export function registerLlmDecisionTool<TShape extends z.ZodRawShape>(registration: CommonLlmRegistration<TShape>): void {
  registerTool({
    server: registration.server,
    deps: registration.deps,
    name: registration.name,
    description: registration.description,
    inputSchema: registration.inputSchema,
    handler: async (args, deps) => {
      const envelope = await executeLlmBackedTool({
        toolName: registration.name,
        purpose: registration.purpose,
        argsSchema: z.object(registration.inputSchema),
        outputSchema: LlmDecisionOutputSchema,
        args,
        deps
      });
      return envelopeToMcpContent(envelope);
    }
  });
}

export function registerLlmGovernanceTool<TShape extends z.ZodRawShape>(
  registration: CommonLlmRegistration<TShape>
): void {
  registerTool({
    server: registration.server,
    deps: registration.deps,
    name: registration.name,
    description: registration.description,
    inputSchema: registration.inputSchema,
    handler: async (args, deps) => {
      const envelope = await executeLlmBackedTool({
        toolName: registration.name,
        purpose: registration.purpose,
        argsSchema: z.object(registration.inputSchema),
        outputSchema: LlmGovernanceOutputSchema,
        args,
        deps
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
