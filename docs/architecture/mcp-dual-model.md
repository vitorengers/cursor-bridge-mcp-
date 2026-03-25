# MCP Dual-Model Architecture

## Goal

Use Claude Code as the orchestrator/producer and Cursor CLI as a second independent reviewer through a custom MCP server.

## Runtime flow

1. Claude Code calls an MCP tool from this server.
2. Tool policy decides deterministic or LLM-backed execution.
3. LLM-backed tools invoke Cursor CLI (`agent -p --output-format json`).
4. Tool normalizes the response into a strict envelope.
5. Claude consumes structured findings/decisions/governance payloads.

## Core components

- `src/server.ts`: MCP server bootstrap and tool registration
- `src/runner/cursorCliRunner.ts`: resilient CLI execution with timeout/retry
- `src/policy/*`: risk scoring and escalation logic
- `src/tools/*`: SDLC tool families
- `src/schema/outputSchemas.ts`: output contracts
- `src/telemetry/*`: JSON logs + in-memory metrics

## Tool taxonomy

- Intake: `repo_snapshot`, `risk_signal_extract`
- Requirements: `challenge_requirements`, `detect_spec_drift`
- Design: `score_architecture_options`, `design_failure_mode_review`
- Review: `review_diff_correctness`, `review_diff_maintainability`, `review_api_impact`
- Security: `security_review`, `threat_model_change`, `migration_safety_review`, `concurrency_race_review`
- Testing: `test_plan_critique`, `generate_edge_case_matrix`, `triage_ci_failure`, `flake_analysis`
- Release: `release_readiness_review`, `rollback_plan_review`, `observability_gap_review`
- Adjudication: `adjudicate_options`, `adjudicate_disagreement`
- Governance: `compute_escalation_level`, `aggregate_findings`, `budget_guard`, `stop_loop_decision`
- Evaluation: `score_review_outcome`, `log_kpi_event`

## Safety model

- Single writer assumption (review tools produce guidance, not direct edits)
- Bounded loops (`stop_loop_decision`)
- Budget guardrails (`budget_guard`)
- Escalation policy with optional human checkpoint (`compute_escalation_level`)

## Output contract

Every tool returns an envelope with:

- `tool_name`, `task_id`, `git_sha`, `risk_level`, `confidence`, `summary`
- optional `findings`
- optional `decision_payload`
- optional `governance_payload`
- optional `metadata`

This enables deterministic downstream orchestration and observability.
