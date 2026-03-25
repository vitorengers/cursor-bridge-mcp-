import { z, ZodType } from "zod";
import { FindingSchema } from "../../schema/outputSchemas.js";
import { ToolEnvelope } from "../../types.js";
import { ToolDependencies } from "./toolDeps.js";
import { buildEnvelope } from "./envelope.js";
import { safeParseJson, stableStringify, stringOrJson } from "./json.js";

interface LlmToolExecutionRequest<TArgs extends z.ZodRawShape, TOutput> {
  toolName: string;
  purpose: string;
  argsSchema: z.ZodObject<TArgs>;
  outputSchema: ZodType<TOutput>;
  args: z.infer<z.ZodObject<TArgs>>;
  deps: ToolDependencies;
}

function pullCandidateObject(parsed: unknown, fallbackText: string): unknown | undefined {
  if (parsed && typeof parsed === "object") {
    const asAny = parsed as Record<string, unknown>;
    if ("result" in asAny && typeof asAny.result === "string") {
      return safeParseJson(asAny.result) ?? asAny.result;
    }
    if ("output" in asAny && typeof asAny.output === "string") {
      return safeParseJson(asAny.output) ?? asAny.output;
    }
    return asAny;
  }

  return safeParseJson(fallbackText);
}

function defaultFindingsFallback(toolName: string, rawText: string): Array<z.infer<typeof FindingSchema>> {
  return [
    {
      id: `${toolName}-raw-response`,
      severity: "info",
      category: "raw_output",
      evidence: rawText.slice(0, 1200) || "No response body was returned by Cursor runner.",
      recommendation: "Inspect raw output and adjust prompt/schema if needed.",
      blocking: false,
      confidence: 0.2
    }
  ];
}

export async function executeLlmBackedTool<TArgs extends z.ZodRawShape, TOutput extends Record<string, unknown>>(
  request: LlmToolExecutionRequest<TArgs, TOutput>
): Promise<ToolEnvelope> {
  const validatedArgs = request.argsSchema.parse(request.args);
  const taskId = typeof validatedArgs.task_id === "string" ? validatedArgs.task_id : `${request.toolName}-task`;
  const gitSha = typeof validatedArgs.git_sha === "string" ? validatedArgs.git_sha : "unknown";
  const riskLevel = (validatedArgs.risk_level as ToolEnvelope["risk_level"]) ?? "medium";

  const prompt = [
    "You are a second-perspective senior software engineer.",
    `Tool: ${request.toolName}`,
    `Purpose: ${request.purpose}`,
    "Return ONLY a valid JSON object.",
    "Output contract requirements:",
    "- summary: string",
    "- confidence: number between 0 and 1",
    "- findings: array (when applicable), each finding includes id, severity, category, evidence, recommendation, blocking, confidence",
    "- decision_payload: include only for decision tools",
    "- governance_payload: include only for governance tools",
    "Input payload:",
    stableStringify(validatedArgs),
    "Do not include markdown or prose outside JSON."
  ].join("\n\n");

  request.deps.metrics.increment(`tool_${request.toolName}_calls_total`);
  const runnerResult = await request.deps.runner.run({
    prompt,
    workingDirectory: request.deps.config.workspaceRoot
  });

  if (!runnerResult.ok) {
    return buildEnvelope({
      toolName: request.toolName,
      taskId,
      gitSha,
      riskLevel,
      confidence: 0.1,
      summary: `Runner failure: ${runnerResult.errorMessage ?? "unknown error"}`,
      findings: defaultFindingsFallback(request.toolName, `${runnerResult.stderr}\n${runnerResult.stdout}`),
      metadata: {
        exit_code: runnerResult.exitCode,
        stderr: runnerResult.stderr.slice(0, 2000)
      }
    });
  }

  const candidate = pullCandidateObject(runnerResult.parsedJson, runnerResult.stdout);
  const parsedFromText = typeof candidate === "string" ? safeParseJson(candidate) : candidate;
  const finalCandidate = parsedFromText && typeof parsedFromText === "object" ? parsedFromText : undefined;

  if (!finalCandidate) {
    return buildEnvelope({
      toolName: request.toolName,
      taskId,
      gitSha,
      riskLevel,
      confidence: 0.25,
      summary: "Runner response was not parseable JSON; returning raw output fallback.",
      findings: defaultFindingsFallback(request.toolName, stringOrJson(runnerResult.parsedJson ?? runnerResult.stdout)),
      metadata: {
        duration_ms: runnerResult.durationMs
      }
    });
  }

  const output = request.outputSchema.safeParse(finalCandidate);
  if (!output.success) {
    return buildEnvelope({
      toolName: request.toolName,
      taskId,
      gitSha,
      riskLevel,
      confidence: 0.3,
      summary: "Runner output failed schema validation; returning normalized fallback.",
      findings: defaultFindingsFallback(request.toolName, stableStringify(finalCandidate)),
      metadata: {
        validation_errors: output.error.flatten(),
        duration_ms: runnerResult.durationMs
      }
    });
  }

  const normalized = output.data as Record<string, unknown>;
  return buildEnvelope({
    toolName: request.toolName,
    taskId,
    gitSha,
    riskLevel,
    confidence: typeof normalized.confidence === "number" ? normalized.confidence : 0.65,
    summary:
      typeof normalized.summary === "string" && normalized.summary.length > 0
        ? normalized.summary
        : `${request.toolName} analysis completed`,
    findings: Array.isArray(normalized.findings)
      ? (normalized.findings as Array<z.infer<typeof FindingSchema>>)
      : undefined,
    decisionPayload:
      normalized.decision_payload && typeof normalized.decision_payload === "object"
        ? (normalized.decision_payload as ToolEnvelope["decision_payload"])
        : undefined,
    governancePayload:
      normalized.governance_payload && typeof normalized.governance_payload === "object"
        ? (normalized.governance_payload as ToolEnvelope["governance_payload"])
        : undefined,
    metadata: {
      duration_ms: runnerResult.durationMs,
      attempts: runnerResult.attempts
    }
  });
}
