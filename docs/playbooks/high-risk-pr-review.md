# Playbook: High-Risk PR Review

## Trigger criteria

Use this playbook when changes touch high-risk domains:

- auth/permissions
- payments/billing
- migrations/schema
- cryptography
- concurrency/runtime-critical code

## Recommended tool chain

1. `repo_snapshot`
2. `risk_signal_extract`
3. `compute_escalation_level`
4. `security_review`
5. `review_diff_correctness`
6. `test_plan_critique`
7. `aggregate_findings`
8. If conflicts: `adjudicate_disagreement`
9. Enforce bounded loop with `stop_loop_decision`

## Gate policy

- If escalation level is `3`, require explicit human approval.
- If blocking findings remain after max rounds, stop auto-loop and escalate.

## Output to preserve

- aggregated findings
- escalation reasons
- loop termination reason
- final go/no-go recommendation
