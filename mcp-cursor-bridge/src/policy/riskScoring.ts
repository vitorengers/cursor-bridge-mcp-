import { RiskLevel } from "../types.js";

export interface DiffStats {
  filesChanged: number;
  linesAdded: number;
  linesDeleted: number;
}

export interface RiskSignalInput {
  changedFiles: string[];
  labels?: string[];
  diffStats: DiffStats;
  hasPublicApiChange?: boolean;
  repeatedFixLoopCount?: number;
  selfReportedConfidence?: number;
}

export interface RiskFactor {
  factor: string;
  weight: number;
  reason: string;
}

export interface RiskScoreResult {
  score: number;
  level: RiskLevel;
  factors: RiskFactor[];
}

const HIGH_RISK_FILE_PATTERNS: Array<{ pattern: RegExp; label: string; weight: number }> = [
  { pattern: /auth|permission|acl|rbac|oauth|token/i, label: "auth_or_permissions", weight: 20 },
  { pattern: /billing|payment|invoice|checkout/i, label: "billing_or_payments", weight: 20 },
  { pattern: /migration|schema|db\/|database/i, label: "db_or_migration", weight: 15 },
  { pattern: /crypto|encrypt|decrypt|hash|sign/i, label: "cryptography", weight: 20 },
  { pattern: /queue|worker|async|concurrent|lock|thread/i, label: "concurrency", weight: 15 },
  { pattern: /infra|deploy|k8s|terraform|helm/i, label: "infrastructure", weight: 10 }
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function scoreToLevel(score: number): RiskLevel {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export function scoreRisk(input: RiskSignalInput): RiskScoreResult {
  const factors: RiskFactor[] = [];
  let score = 0;

  const { filesChanged, linesAdded, linesDeleted } = input.diffStats;
  const changedFootprint = filesChanged + Math.floor((linesAdded + linesDeleted) / 120);
  if (changedFootprint > 0) {
    const weight = clamp(changedFootprint, 1, 20);
    factors.push({
      factor: "change_footprint",
      weight,
      reason: `files=${filesChanged}, lines=${linesAdded + linesDeleted}`
    });
    score += weight;
  }

  for (const pattern of HIGH_RISK_FILE_PATTERNS) {
    const matched = input.changedFiles.some((file) => pattern.pattern.test(file));
    if (matched) {
      factors.push({
        factor: pattern.label,
        weight: pattern.weight,
        reason: "matched high-risk path pattern"
      });
      score += pattern.weight;
    }
  }

  if (input.hasPublicApiChange) {
    factors.push({
      factor: "public_api_change",
      weight: 15,
      reason: "public API change detected"
    });
    score += 15;
  }

  const fixLoops = input.repeatedFixLoopCount ?? 0;
  if (fixLoops > 1) {
    const weight = clamp(fixLoops * 5, 5, 15);
    factors.push({
      factor: "repeated_fix_loops",
      weight,
      reason: `${fixLoops} repeated fix loops`
    });
    score += weight;
  }

  const confidence = input.selfReportedConfidence;
  if (typeof confidence === "number") {
    const bounded = clamp(confidence, 0, 1);
    if (bounded < 0.6) {
      const weight = Math.round((0.6 - bounded) * 30);
      factors.push({
        factor: "low_confidence",
        weight,
        reason: `self confidence=${bounded}`
      });
      score += weight;
    }
  }

  const labels = input.labels ?? [];
  if (labels.some((label) => /security|critical|hotfix|prod/i.test(label))) {
    factors.push({
      factor: "high_priority_label",
      weight: 15,
      reason: "security/critical/hotfix/prod label detected"
    });
    score += 15;
  }

  score = clamp(score, 0, 100);
  return { score, level: scoreToLevel(score), factors };
}
