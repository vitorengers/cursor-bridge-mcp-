# Playbook: Spec Ambiguity Adjudication

## Purpose

Resolve ambiguous requirements before implementation expands scope incorrectly.

## Recommended tool chain

1. `challenge_requirements`
2. `generate_edge_case_matrix`
3. If architecture alternatives exist: `score_architecture_options`
4. If model perspectives disagree: `adjudicate_disagreement`
5. If explicit A/B options are available: `adjudicate_options`

## Output expectations

- contradictions and ambiguities
- missing acceptance criteria
- prioritized edge cases
- explicit final decision with rationale and residual risks

## Escalation

If adjudication confidence is low or residual risks are high, stop and request product/engineering owner decision.
