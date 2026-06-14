// Extracted pattern from production utility map platform; sanitized for research.

import area from "@turf/area";
import simplify from "@turf/simplify";
import type { Feature, Polygon } from "geojson";

export function lassoToleranceForZoom(zoom: number): number {
  return 1 / Math.pow(1.05, 10 * zoom);
}

function closeRing(ring: number[][]): number[][] {
  if (ring.length === 0) return ring;
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (!first || !last) return ring;
  if (first[0] === last[0] && first[1] === last[1]) return ring;
  return [...ring, first];
}

function ringToPolygonFeature(ring: number[][]): Feature<Polygon> {
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [closeRing(ring)] },
  };
}

export function simplifyLassoRing(ring: number[][], zoom: number): number[][] {
  if (ring.length <= 3) return closeRing(ring);
  const tolerance = lassoToleranceForZoom(zoom);
  try {
    const simplified = simplify(ringToPolygonFeature(ring), {
      tolerance,
      highQuality: true,
    });
    const coords = simplified.geometry.coordinates[0];
    if (coords && coords.length >= 4) return coords;
  } catch {
    // keep input on degenerate rings
  }
  return closeRing(ring);
}

export const MIN_LASSO_AREA_SQ_METERS = 1;

export function lassoRingAreaSqMeters(ring: number[][]): number {
  if (ring.length < 3) return 0;
  try {
    return Math.abs(area(ringToPolygonFeature(ring)));
  } catch {
    return 0;
  }
}

export function isValidLassoRing(ring: number[][]): boolean {
  return lassoRingAreaSqMeters(ring) >= MIN_LASSO_AREA_SQ_METERS;
}
