import { z } from "zod";

export const RiskLevelSchema = z.enum(["low", "medium", "high", "critical"]);
export const SeveritySchema = z.enum(["info", "low", "medium", "high", "critical"]);

export const FindingSchema = z.object({
  id: z.string().min(1),
  severity: SeveritySchema,
  category: z.string().min(1),
  file: z.string().min(1).optional(),
  line_start: z.number().int().positive().optional(),
  line_end: z.number().int().positive().optional(),
  evidence: z.string().min(1),
  recommendation: z.string().min(1),
  blocking: z.boolean(),
  confidence: z.number().min(0).max(1)
});

export const DecisionPayloadSchema = z.object({
  decision: z.string().min(1),
  rationale: z.string().min(1),
  alternatives_considered: z.array(z.string()),
  residual_risks: z.array(z.string())
});

export const GovernancePayloadSchema = z.object({
  allowed: z.boolean(),
  reason: z.string().min(1),
  next_step: z.string().min(1)
});

export const ToolEnvelopeSchema = z.object({
  tool_name: z.string().min(1),
  task_id: z.string().min(1),
  git_sha: z.string().min(1),
  risk_level: RiskLevelSchema,
  confidence: z.number().min(0).max(1),
  summary: z.string().min(1),
  findings: z.array(FindingSchema).optional(),
  decision_payload: DecisionPayloadSchema.optional(),
  governance_payload: GovernancePayloadSchema.optional(),
  metadata: z.record(z.unknown()).optional()
});

export type ToolEnvelopeInput = z.infer<typeof ToolEnvelopeSchema>;
