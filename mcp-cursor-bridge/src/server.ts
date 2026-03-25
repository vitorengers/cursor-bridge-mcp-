import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { CursorCliRunner } from "./runner/cursorCliRunner.js";
import { InMemoryMetrics } from "./telemetry/metrics.js";
import { JsonLogger } from "./telemetry/logger.js";
import { registerAllTools } from "./tools/index.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = new JsonLogger(config.logLevel);
  const metrics = new InMemoryMetrics();
  const runner = new CursorCliRunner(
    {
      command: config.cursor.command,
      defaultModel: config.cursor.model,
      defaultTimeoutMs: config.cursor.timeoutMs,
      defaultRetries: config.cursor.maxRetries,
      defaultWorkingDirectory: config.workspaceRoot
    },
    logger,
    metrics
  );

  const server = new McpServer({
    name: config.serverName,
    version: config.serverVersion
  });

  registerAllTools(server, {
    config,
    logger,
    metrics,
    runner
  });

  server.tool("bridge_health", "Health check and runtime snapshot", async () => {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              status: "ok",
              server: { name: config.serverName, version: config.serverVersion },
              workspace_root: config.workspaceRoot,
              cursor_command: config.cursor.command,
              metrics: metrics.snapshot()
            },
            null,
            2
          )
        }
      ]
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("MCP server started", {
    name: config.serverName,
    version: config.serverVersion
  });
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  process.stderr.write(`${JSON.stringify({ level: "error", message })}\n`);
  process.exit(1);
});
