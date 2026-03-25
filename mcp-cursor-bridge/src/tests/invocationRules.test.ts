import test from "node:test";
import assert from "node:assert/strict";
import { computeEscalation, shouldInvokeSecondModel } from "../policy/invocationRules.js";

test("computeEscalation enforces human approval for critical risk", () => {
  const result = computeEscalation({
    riskLevel: "critical",
    confidence: 0.5,
    unresolvedBlockingFindings: 1,
    round: 2
  });

  assert.equal(result.level, 3);
  assert.equal(result.requiresHumanApproval, true);
  assert.equal(shouldInvokeSecondModel(result.level), true);
});

test("computeEscalation stays low for low risk and high confidence", () => {
  const result = computeEscalation({
    riskLevel: "low",
    confidence: 0.95,
    unresolvedBlockingFindings: 0,
    round: 1
  });

  assert.equal(result.level, 0);
  assert.equal(result.requiresHumanApproval, false);
  assert.equal(shouldInvokeSecondModel(result.level), false);
});
