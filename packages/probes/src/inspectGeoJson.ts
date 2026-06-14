import { readFileSync, existsSync } from "node:fs";
import type { FeatureCollection, Polygon, Position } from "geojson";

export type GeoJsonInspectResult = {
  ok: boolean;
  path: string;
  featureCount: number;
  errors: string[];
  warnings: string[];
  bbox?: [number, number, number, number];
};

function ringClosed(ring: Position[]): boolean {
  if (ring.length < 4) return false;
  const first = ring[0];
  const last = ring[ring.length - 1];
  return first[0] === last[0] && first[1] === last[1];
}

function computeBbox(fc: FeatureCollection): [number, number, number, number] {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  for (const f of fc.features) {
    const coords = JSON.stringify(f.geometry);
    const matches = coords.match(/-?\d+\.?\d*/g)?.map(Number) ?? [];
    for (let i = 0; i < matches.length - 1; i += 2) {
      const lng = matches[i];
      const lat = matches[i + 1];
      if (lng === undefined || lat === undefined) continue;
      if (Math.abs(lng) > 180 || Math.abs(lat) > 90) continue;
      minLng = Math.min(minLng, lng);
      minLat = Math.min(minLat, lat);
      maxLng = Math.max(maxLng, lng);
      maxLat = Math.max(maxLat, lat);
    }
  }

  return [minLng, minLat, maxLng, maxLat];
}

export function inspectGeoJsonFile(filePath: string): GeoJsonInspectResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!existsSync(filePath)) {
    return { ok: false, path: filePath, featureCount: 0, errors: [`Not found: ${filePath}`], warnings };
  }

  let fc: FeatureCollection;
  try {
    fc = JSON.parse(readFileSync(filePath, "utf-8")) as FeatureCollection;
  } catch {
    return { ok: false, path: filePath, featureCount: 0, errors: ["Invalid JSON"], warnings };
  }

  if (fc.type !== "FeatureCollection") {
    errors.push("Root must be FeatureCollection");
  }

  for (const [i, feature] of fc.features.entries()) {
    const geom = feature.geometry;
    if (geom?.type === "Polygon") {
      const poly = geom as Polygon;
      for (const [ri, ring] of poly.coordinates.entries()) {
        if (!ringClosed(ring)) {
          errors.push(`Feature ${i} ring ${ri} not closed (T5)`);
        }
      }
    }
  }

  const bbox = computeBbox(fc);
  if (bbox[0] < -180 || bbox[2] > 180 || bbox[1] < -90 || bbox[3] > 90) {
    warnings.push("Coordinates outside WGS84 range — check CRS (T3)");
  }

  return {
    ok: errors.length === 0,
    path: filePath,
    featureCount: fc.features?.length ?? 0,
    errors,
    warnings,
    bbox,
  };
}
