import { describe, expect, it } from "vitest";
import { classifyFromProbe, getDefectClass } from "../defectClasses";

describe("defectClasses", () => {
  it("has T1–T13 defined", () => {
    expect(getDefectClass("T1")).toBeDefined();
    expect(getDefectClass("T13")).toBeDefined();
  });

  it("classifies tenant mismatch as T1", () => {
    expect(classifyFromProbe({ tenantMismatch: true })).toContain("T1");
  });

  it("classifies hierarchy click failure as T7", () => {
    expect(
      classifyFromProbe({
        mode: "hierarchyExplore",
        expectedHierarchyClick: true,
        topFeatureSource: "network-circuits-tenant",
      })
    ).toContain("T7");
  });
});
