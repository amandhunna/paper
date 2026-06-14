import { describe, expect, it, beforeEach } from "vitest";
import {
  clearMapConfigForTests,
  resolveMapCenterEntry,
  resolveTilesetTenantId,
  setMapConfigForTests,
  FALLBACK_MAP_CENTER,
  buildCircuitTileSourceId,
} from "../tilesetResolver";

describe("tilesetResolver", () => {
  beforeEach(() => clearMapConfigForTests());

  it("resolveMapCenterEntry returns loaded entry when tenant matches", () => {
    setMapConfigForTests("utility_alpha", {
      longitude: -92,
      latitude: 32,
      zoom: 6,
    });
    expect(resolveMapCenterEntry("utility_alpha").longitude).toBe(-92);
  });

  it("resolveTilesetTenantId uses tilesetTenantId alias", () => {
    setMapConfigForTests("tenant_a", {
      tilesetTenantId: "utility_beta",
      longitude: -71,
      latitude: 42,
      zoom: 7,
    });
    expect(resolveTilesetTenantId("tenant_a")).toBe("utility_beta");
  });

  it("falls back when config not loaded", () => {
    expect(resolveMapCenterEntry("missing")).toEqual(FALLBACK_MAP_CENTER);
  });

  it("buildCircuitTileSourceId with state suffix", () => {
    expect(buildCircuitTileSourceId("utility_alpha", "tx")).toBe(
      "utility_alpha_circuits_tx"
    );
    expect(buildCircuitTileSourceId("utility_alpha", "")).toBe(
      "utility_alpha_circuits"
    );
  });
});
