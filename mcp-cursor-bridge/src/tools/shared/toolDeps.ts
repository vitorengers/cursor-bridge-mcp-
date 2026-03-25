import { CursorCliRunner } from "../../runner/cursorCliRunner.js";
import { BridgeConfig, Logger, Metrics } from "../../types.js";

export interface ToolDependencies {
  config: BridgeConfig;
  logger: Logger;
  metrics: Metrics;
  runner: CursorCliRunner;
}
