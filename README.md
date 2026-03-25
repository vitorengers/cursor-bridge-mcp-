# CursorMCP Dual-Model Setup

This workspace contains a full custom MCP bridge server:

- Path: `mcp-cursor-bridge`
- Purpose: let Claude Code invoke Cursor CLI as a second engineering perspective

## Quick start

```bash
cd mcp-cursor-bridge
npm install
npm run check
```

## Start MCP server

```bash
cd mcp-cursor-bridge
npm start
```

## Config templates included

- `.mcp.json`
- `.cursor/mcp.json`
- `.claude/settings.local.json`

You can adjust paths/env according to your local setup.
