import { describe, expect, it } from "vitest";
import {
  isHierarchySourceClick,
  isNetworkViewActive,
  resolveClickPolicy,
} from "../interactionPolicy";

describe("isHierarchySourceClick", () => {
  it("returns true for level hierarchy sources", () => {
    expect(
      isHierarchySourceClick({
        features: [{ source: "level-2-source-1", properties: {} }],
      })
    ).toBe(true);
  });

  it("returns false for network line sources", () => {
    expect(
      isHierarchySourceClick({
        features: [{ source: "network-circuits-tenant", properties: {} }],
      })
    ).toBe(false);
  });
});

describe("isNetworkViewActive", () => {
  it("is false at state/region navigation levels", () => {
    expect(isNetworkViewActive({ subRegion: "", circuit: "" })).toBe(false);
  });

  it("is true when subregion is selected", () => {
    expect(isNetworkViewActive({ subRegion: "sr-1", circuit: "" })).toBe(true);
  });
});

describe("resolveClickPolicy", () => {
  const hierarchyClick = {
    features: [{ source: "level-1-source-1" }],
  };
  const circuitClick = {
    features: [{ source: "network-circuits-tenant" }],
  };

  it("M1: drill-down on hierarchy click only", () => {
    expect(
      resolveClickPolicy({
        mode: "hierarchyExplore",
        hierarchy: { subRegion: "", circuit: "" },
        event: hierarchyClick,
      })
    ).toEqual({ action: "drillDown", event: hierarchyClick });

    expect(
      resolveClickPolicy({
        mode: "hierarchyExplore",
        hierarchy: { subRegion: "", circuit: "" },
        event: circuitClick,
      })
    ).toEqual({ action: "none" });
  });

  it("M2: network view suppresses all clicks", () => {
    expect(
      resolveClickPolicy({
        mode: "hierarchyExplore",
        hierarchy: { subRegion: "sr-1", circuit: "" },
        event: hierarchyClick,
      })
    ).toEqual({ action: "none" });
  });

  it("M3: full map passes to full handler", () => {
    expect(
      resolveClickPolicy({
        mode: "fullMap",
        hierarchy: { subRegion: "", circuit: "" },
        event: circuitClick,
      })
    ).toEqual({ action: "fullHandler", event: circuitClick });
  });
});
