import { ToolEnvelopeSchema } from "../../schema/outputSchemas.js";
import { RiskLevel, ToolEnvelope } from "../../types.js";

export interface EnvelopeInput {
  toolName: string;
  taskId: string;
  gitSha?: string;
  riskLevel?: RiskLevel;
  confidence?: number;
  summary: string;
  findings?: ToolEnvelope["findings"];
  decisionPayload?: ToolEnvelope["decision_payload"];
  governancePayload?: ToolEnvelope["governance_payload"];
  metadata?: Record<string, unknown>;
}

function sanitizeConfidence(confidence?: number): number {
  if (typeof confidence !== "number" || Number.isNaN(confidence)) {
    return 0.5;
  }
  return Math.min(Math.max(confidence, 0), 1);
}

export function buildEnvelope(input: EnvelopeInput): ToolEnvelope {
  const candidate: ToolEnvelope = {
    tool_name: input.toolName,
    task_id: input.taskId || "task-unknown",
    git_sha: input.gitSha && input.gitSha.length > 0 ? input.gitSha : "unknown",
    risk_level: input.riskLevel ?? "medium",
    confidence: sanitizeConfidence(input.confidence),
    summary: input.summary,
    findings: input.findings,
    decision_payload: input.decisionPayload,
    governance_payload: input.governancePayload,
    metadata: input.metadata
  };

  return ToolEnvelopeSchema.parse(candidate);
}

export function envelopeToMcpContent(envelope: ToolEnvelope): { content: Array<{ type: "text"; text: string }> } {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(envelope, null, 2)
      }
    ]
  };
}
