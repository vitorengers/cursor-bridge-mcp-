import { z } from "zod";

export const BaseContextSchema = {
  task_id: z.string().default("task-unknown"),
  git_sha: z.string().default("unknown"),
  risk_level: z.enum(["low", "medium", "high", "critical"]).default("medium")
};
