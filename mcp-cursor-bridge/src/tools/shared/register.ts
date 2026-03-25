import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { envelopeToMcpContent } from "./envelope.js";
import { ToolDependencies } from "./toolDeps.js";

export async function withToolExecution(
  name: string,
  execute: () => Promise<ReturnType<typeof envelopeToMcpContent>>
): Promise<ReturnType<typeof envelopeToMcpContent>> {
  try {
    return await execute();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected tool error";
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              tool_name: name,
              summary: "Unexpected execution error",
              error: message
            },
            null,
            2
          )
        }
      ]
    };
  }
}

export interface ToolRegistration<TShape extends z.ZodRawShape> {
  server: McpServer;
  deps: ToolDependencies;
  name: string;
  description: string;
  inputSchema: TShape;
  handler: (args: z.infer<z.ZodObject<TShape>>, deps: ToolDependencies) => Promise<ReturnType<typeof envelopeToMcpContent>>;
}

export function registerTool<TShape extends z.ZodRawShape>(registration: ToolRegistration<TShape>): void {
  const register = registration.server.registerTool.bind(registration.server) as (
    name: string,
    config: Record<string, unknown>,
    cb: (args: unknown, extra: unknown) => Promise<{ content: Array<{ type: "text"; text: string }> }>
  ) => void;

  register(
    registration.name,
    {
      description: registration.description,
      inputSchema: registration.inputSchema
    },
    async (args, _extra) =>
      withToolExecution(registration.name, () =>
        registration.handler(args as z.infer<z.ZodObject<TShape>>, registration.deps)
      )
  );
}
