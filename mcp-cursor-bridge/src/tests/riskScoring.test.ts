import test from "node:test";
import assert from "node:assert/strict";
import { scoreRisk } from "../policy/riskScoring.js";

test("scoreRisk returns critical for high-risk patterns and large diff", () => {
  const result = scoreRisk({
    changedFiles: ["src/auth/token.ts", "db/migrations/2026_add_payments.sql"],
    labels: ["security", "prod"],
    diffStats: {
      filesChanged: 12,
      linesAdded: 1400,
      linesDeleted: 300
    },
    hasPublicApiChange: true,
    repeatedFixLoopCount: 3,
    selfReportedConfidence: 0.35
  });

  assert.equal(result.level, "critical");
  assert.ok(result.score >= 80);
  assert.ok(result.factors.length > 3);
});

test("scoreRisk returns low for small and safe changes", () => {
  const result = scoreRisk({
    changedFiles: ["docs/readme.md"],
    diffStats: {
      filesChanged: 1,
      linesAdded: 10,
      linesDeleted: 2
    },
    selfReportedConfidence: 0.9
  });

  assert.equal(result.level, "low");
  assert.ok(result.score < 35);
});
