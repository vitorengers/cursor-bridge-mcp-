import { z } from "zod";
import {
  DecisionPayloadSchema,
  FindingSchema,
  GovernancePayloadSchema
} from "../../schema/outputSchemas.js";

export const LlmReviewOutputSchema = z.object({
  summary: z.string(),
  confidence: z.number().min(0).max(1),
  findings: z.array(FindingSchema)
});

export const LlmDecisionOutputSchema = z.object({
  summary: z.string(),
  confidence: z.number().min(0).max(1),
  decision_payload: DecisionPayloadSchema,
  findings: z.array(FindingSchema).optional()
});

export const LlmGovernanceOutputSchema = z.object({
  summary: z.string(),
  confidence: z.number().min(0).max(1),
  governance_payload: GovernancePayloadSchema,
  findings: z.array(FindingSchema).optional()
});
