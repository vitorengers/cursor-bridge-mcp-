import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildEnvelope, envelopeToMcpContent } from "../shared/envelope.js";
import { BaseContextSchema } from "../shared/commonSchemas.js";
import { registerTool } from "../shared/register.js";
import { ToolDependencies } from "../shared/toolDeps.js";
import { getChangedFiles, getDiffStats, getHeadSha } from "../shared/git.js";
import { isPathAllowed } from "../../security/pathPolicy.js";

const RepoSnapshotInputSchema = {
  ...BaseContextSchema,
  repo_path: z.string().optional(),
  include_globs: z.array(z.string()).optional(),
  exclude_globs: z.array(z.string()).optional(),
  changed_files: z.array(z.string()).optional()
};

export function registerRepoSnapshotTool(server: McpServer, deps: ToolDependencies): void {
  registerTool({
    server,
    deps,
    name: "repo_snapshot",
    description: "Collect compact repository state and diff footprint for orchestration.",
    inputSchema: RepoSnapshotInputSchema,
    handler: async (args) => {
      const repoPath = args.repo_path ?? deps.config.workspaceRoot;
      if (!isPathAllowed(repoPath, deps.config.allowedPaths)) {
        const denied = buildEnvelope({
          toolName: "repo_snapshot",
          taskId: args.task_id,
          gitSha: args.git_sha,
          riskLevel: args.risk_level,
          confidence: 1,
          summary: "Requested path is outside allowlist.",
          governancePayload: {
            allowed: false,
            reason: "repo_path outside MCP_ALLOWED_PATHS",
            next_step: "request_allowed_path_or_update_policy"
          },
          metadata: {
            repo_path: repoPath,
            allowed_paths: deps.config.allowedPaths
          }
        });
        return envelopeToMcpContent(denied);
      }

      let changedFiles = args.changed_files ?? [];
      let diffStats = { filesChanged: 0, linesAdded: 0, linesDeleted: 0 };
      let gitSha = args.git_sha;
      let source = "input";

      try {
        if (!changedFiles.length) {
          changedFiles = await getChangedFiles(repoPath);
        }
        diffStats = await getDiffStats(repoPath);
        if (!gitSha || gitSha === "unknown") {
          gitSha = await getHeadSha(repoPath);
        }
        source = "git";
      } catch (error) {
        deps.logger.warn("repo_snapshot fallback without git", {
          reason: error instanceof Error ? error.message : "unknown"
        });
      }

      const envelope = buildEnvelope({
        toolName: "repo_snapshot",
        taskId: args.task_id,
        gitSha,
        riskLevel: args.risk_level,
        confidence: 0.9,
        summary: `Repository snapshot collected from ${source}.`,
        metadata: {
          repo_path: repoPath,
          include_globs: args.include_globs ?? [],
          exclude_globs: args.exclude_globs ?? [],
          changed_files: changedFiles,
          diff_stats: diffStats
        }
      });
      return envelopeToMcpContent(envelope);
    }
  });
}
