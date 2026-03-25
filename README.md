# cursor-bridge-mcp

A custom MCP server that gives Claude Code (or any MCP client) a second engineering perspective via Cursor CLI.

> Two AIs with different training catch different classes of bugs. This isn't about one checking the other — it's about two perspectives on the same code.

## What It Does

Connects Claude Code to GPT-5.4 (or any Cursor-supported model) through 30+ specialized tools across the full SDLC:

| Stage | Tools | Purpose |
|-------|-------|---------|
| **Intake** | `repo_snapshot`, `risk_signal_extract` | Understand codebase state |
| **Requirements** | `challenge_requirements`, `detect_spec_drift` | Validate specs before building |
| **Design** | `design_failure_mode_review`, `score_architecture_options` | Compare approaches, find failure modes |
| **Review** | `review_diff_correctness`, `review_diff_maintainability`, `review_api_impact` | Dual-AI code review |
| **Security** | `security_review`, `threat_model_change`, `concurrency_race_review`, `migration_safety_review` | Security analysis |
| **Testing** | `test_plan_critique`, `generate_edge_case_matrix`, `flake_analysis`, `triage_ci_failure` | Test quality |
| **Release** | `release_readiness_review`, `observability_gap_review`, `rollback_plan_review` | Deployment safety |
| **Adjudication** | `adjudicate_disagreement`, `adjudicate_options` | Resolve AI disagreements |
| **Governance** | `budget_guard`, `stop_loop_decision`, `aggregate_findings` | Control loops & budgets |

## Quick Start

```bash
# 1. Clone and build
git clone https://github.com/YOUR_USERNAME/cursor-bridge-mcp.git
cd cursor-bridge-mcp/mcp-cursor-bridge
npm install
npm run build

# 2. Add to your project's .mcp.json
```

```json
{
  "mcpServers": {
    "cursor-bridge": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/cursor-bridge-mcp/mcp-cursor-bridge/dist/server.js"],
      "env": {
        "CURSOR_AGENT_COMMAND": "agent",
        "CURSOR_AGENT_MODEL": "gpt-5.4-xhigh",
        "CURSOR_AGENT_TIMEOUT_MS": "600000",
        "MCP_WORKSPACE_ROOT": "/path/to/your/project",
        "MCP_ALLOWED_PATHS": "/path/to/your/project"
      }
    }
  }
}
```

```bash
# 3. Restart Claude Code — the tools are now available
```

## Prerequisites

- Node.js 20+
- [Cursor CLI](https://www.cursor.com/) installed and authenticated (`agent` command)
- A Cursor subscription with access to the model you want to use

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `CURSOR_AGENT_COMMAND` | `agent` | Cursor CLI command |
| `CURSOR_AGENT_MODEL` | — | Model ID (e.g., `gpt-5.4-xhigh`, `claude-4.6-opus-high`) |
| `CURSOR_AGENT_TIMEOUT_MS` | `120000` | Per-tool timeout |
| `CURSOR_AGENT_MAX_RETRIES` | `1` | Retry count on failure |
| `MCP_WORKSPACE_ROOT` | cwd | Project root for file access |
| `MCP_ALLOWED_PATHS` | workspace root | Comma-separated path allowlist |
| `MCP_LOG_LEVEL` | `info` | Log verbosity (debug/info/warn/error) |

## How It Works

1. Claude Code calls a tool (e.g., `security_review`)
2. The bridge constructs a structured prompt with context
3. Invokes `cursor agent --trust -p "..." --model gpt-5.4-xhigh --output-format json`
4. Parses the response into a normalized envelope
5. Returns findings to Claude Code

All tools return a consistent envelope:
```json
{
  "tool_name": "review_diff_correctness",
  "confidence": 0.89,
  "summary": "Not safe as-is: race condition in wallet debit",
  "findings": [
    {
      "id": "finding-001",
      "severity": "high",
      "category": "concurrency",
      "evidence": "...",
      "recommendation": "Use SELECT ... FOR UPDATE",
      "blocking": true
    }
  ]
}
```

## Features

- **Resilient**: Malformed LLM output falls back to normalized envelope
- **Governance tools are deterministic**: `budget_guard`, `compute_escalation_level` don't need LLM
- **stdio-based**: Works with any MCP client (Claude Code, Cursor, custom)
- **Observable**: JSON structured logging + in-memory metrics via `bridge_health`

## Development

```bash
cd mcp-cursor-bridge
npm run dev      # Run with tsx (hot reload)
npm run build    # Compile TypeScript
npm test         # Run tests
npm run check    # Build + test
```

## Related Projects

| Project | Description |
|---------|-------------|
| [agentic-os](https://github.com/YOUR_USERNAME/agentic-os) | Full AI development operating system template for Claude Code. Uses cursor-bridge-mcp for dual-AI review, plus Obsidian integration, specialized agents, slash commands, and pre-commit hooks. |

## License

MIT
