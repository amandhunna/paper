import { describe, expect, it } from "vitest";
import { inspectMapConfigFile } from "../inspectConfig";
import { inspectGeoJsonFile } from "../inspectGeoJson";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));

describe("inspectConfig", () => {
  it("validates utility-alpha valid config", () => {
    const result = inspectMapConfigFile(
      resolve(repoRoot, "fixtures/map-config/utility-alpha/map-config.valid.json"),
      "utility-alpha"
    );
    expect(result.ok).toBe(true);
    expect(result.tilesetTenantId).toBe("utility-alpha");
  });

  it("warns on wrong alias", () => {
    const result = inspectMapConfigFile(
      resolve(repoRoot, "fixtures/map-config/utility-alpha/map-config.wrong-alias.json"),
      "utility-alpha"
    );
    expect(result.warnings.some((w) => w.includes("T1"))).toBe(true);
  });
});

describe("inspectGeoJson", () => {
  it("validates regions geojson", () => {
    const result = inspectGeoJsonFile(
      resolve(repoRoot, "fixtures/geojson/utility-alpha/regions.geojson")
    );
    expect(result.ok).toBe(true);
    expect(result.featureCount).toBeGreaterThan(0);
  });
});
