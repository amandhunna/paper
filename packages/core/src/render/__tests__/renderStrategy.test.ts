import { describe, expect, it } from "vitest";
import {
  computeCircuitStats,
  resolveRenderStrategy,
  FEATURE_STATE_MIN_CIRCUITS,
} from "../renderStrategy";

describe("renderStrategy", () => {
  it("uses filterPerLevel for small sets", () => {
    const stats = computeCircuitStats([50, 30, 20]);
    expect(resolveRenderStrategy(stats)).toBe("filterPerLevel");
  });

  it("switches to featureState at scale threshold", () => {
    const stats = computeCircuitStats([400, 401]);
    expect(stats.totalCircuits).toBeGreaterThanOrEqual(FEATURE_STATE_MIN_CIRCUITS);
    expect(resolveRenderStrategy(stats)).toBe("featureState");
  });
});
