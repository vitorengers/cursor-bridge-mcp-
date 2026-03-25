# Dual-Model KPI Framework

## Quality KPIs

- post-merge incident rate
- severity-weighted escaped defects
- security findings caught pre-merge

## Delivery KPIs

- cycle time per task
- number of critique/fix rounds
- mean-time-to-green for CI

## Economics KPIs

- estimated token usage per task
- latency per tool chain
- second-model invocation rate by risk tier

## Decision Quality KPIs

- disagreement rate between perspectives
- human override rate on governance decisions
- precision/recall proxy from `score_review_outcome`

## Instrumentation points

- log each stage via `log_kpi_event`
- aggregate envelope metadata for dashboarding
- monitor `bridge_health` for server-side counters/timers
