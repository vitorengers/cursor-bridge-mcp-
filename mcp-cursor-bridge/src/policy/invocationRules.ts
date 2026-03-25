import { RiskLevel } from "../types.js";

export interface EscalationInput {
  riskLevel: RiskLevel;
  confidence?: number;
  unresolvedBlockingFindings?: number;
  round?: number;
}

export interface EscalationDecision {
  level: 0 | 1 | 2 | 3;
  reasons: string[];
  requiresHumanApproval: boolean;
}

function bumpLevel(current: 0 | 1 | 2 | 3, next: 0 | 1 | 2 | 3): 0 | 1 | 2 | 3 {
  return current >= next ? current : next;
}

function isLowConfidence(confidence?: number): boolean {
  if (typeof confidence !== "number") {
    return false;
  }
  return confidence < 0.6;
}

export function computeEscalation(input: EscalationInput): EscalationDecision {
  const reasons: string[] = [];
  let level: 0 | 1 | 2 | 3 = 0;
  let requiresHumanApproval = false;

  if (input.riskLevel === "medium") {
    level = bumpLevel(level, 1);
    reasons.push("medium risk change");
  }
  if (input.riskLevel === "high") {
    level = bumpLevel(level, 2);
    reasons.push("high risk change");
  }
  if (input.riskLevel === "critical") {
    level = bumpLevel(level, 3);
    reasons.push("critical risk change");
  }

  if (isLowConfidence(input.confidence)) {
    level = bumpLevel(level, 1);
    reasons.push("low confidence");
  }

  const blockers = input.unresolvedBlockingFindings ?? 0;
  if (blockers > 0) {
    level = bumpLevel(level, 2);
    reasons.push(`${blockers} unresolved blocking findings`);
  }

  const round = input.round ?? 1;
  if (round >= 3) {
    level = bumpLevel(level, 3);
    reasons.push("bounded-loop escalation threshold reached");
  }

  if (level >= 3) {
    requiresHumanApproval = true;
  }

  return {
    level,
    reasons,
    requiresHumanApproval
  };
}

export function shouldInvokeSecondModel(level: 0 | 1 | 2 | 3): boolean {
  return level >= 1;
}
