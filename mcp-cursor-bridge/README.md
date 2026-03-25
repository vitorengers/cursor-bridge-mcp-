# MCP Cursor Bridge

Custom MCP server that gives Claude Code a second engineering perspective via Cursor CLI.

## What it provides

- Full tool surface across SDLC stages:
  - intake, requirements, design, review, security, testing, release
  - adjudication, governance, evaluation
- Policy-driven escalation (`compute_escalation_level`)
- Budget and bounded-loop controls (`budget_guard`, `stop_loop_decision`)
- Structured normalized envelopes for all tool outputs
- Observability with JSON logs and in-memory metrics snapshot (`bridge_health`)

## Prerequisites

- Node.js 20+
- Cursor CLI installed and authenticated (`agent`)

## Install

```bash
cd mcp-cursor-bridge
npm install
npm run build
```

## Run

```bash
npm start
```

## Development

```bash
npm run dev
```

## Validate

```bash
npm run check
```

## Environment variables

See `.env.example` for supported variables.

Key variables:

- `CURSOR_AGENT_COMMAND` (default `agent`)
- `CURSOR_AGENT_MODEL` (optional)
- `CURSOR_AGENT_TIMEOUT_MS` (default `120000`)
- `CURSOR_AGENT_MAX_RETRIES` (default `1`)
- `MCP_WORKSPACE_ROOT` (default current directory)
- `MCP_ALLOWED_PATHS` (comma-separated allowlist; default workspace root)

## Notes

- LLM-backed tools are resilient to malformed output and return normalized fallback envelopes.
- Governance tools are deterministic and do not require LLM calls.
- This server is stdio-based and ready to be registered from Claude Code/Cursor using provided config templates in project root.
