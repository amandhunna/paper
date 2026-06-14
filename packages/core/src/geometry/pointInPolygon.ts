// Extracted pattern from production utility map platform; sanitized for research.

import type { MultiPolygon, Polygon, Position } from "geojson";

const RAY_EPS = 1e-12;

function isLngLatInRing(lng: number, lat: number, ring: Position[]): boolean {
  if (ring.length < 3) return false;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const pi = ring[i];
    const pj = ring[j];
    if (!pi || !pj || pi.length < 2 || pj.length < 2) continue;
    const xi = Number(pi[0]);
    const yi = Number(pi[1]);
    const xj = Number(pj[0]);
    const yj = Number(pj[1]);
    const denom = yj - yi;
    if (Math.abs(denom) < RAY_EPS) continue;
    const intersect =
      (yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / denom + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLngLatInsidePolygon(lng: number, lat: number, polygon: Polygon): boolean {
  const rings = polygon.coordinates;
  const exterior = rings[0];
  if (!exterior || exterior.length < 3) return false;
  if (!isLngLatInRing(lng, lat, exterior)) return false;
  for (let h = 1; h < rings.length; h++) {
    const hole = rings[h];
    if (hole && hole.length >= 3 && isLngLatInRing(lng, lat, hole)) {
      return false;
    }
  }
  return true;
}

function isLngLatInsideMultiPolygon(
  lng: number,
  lat: number,
  multi: MultiPolygon
): boolean {
  for (const polyCoords of multi.coordinates) {
    const piece: Polygon = { type: "Polygon", coordinates: polyCoords };
    if (isLngLatInsidePolygon(lng, lat, piece)) return true;
  }
  return false;
}

export function isLngLatInsidePolygonalGeometry(
  lngLat: readonly [number, number],
  geometry: Polygon | MultiPolygon | null | undefined
): boolean {
  if (!geometry) return false;
  const [lng, lat] = lngLat;
  if (geometry.type === "Polygon") return isLngLatInsidePolygon(lng, lat, geometry);
  if (geometry.type === "MultiPolygon") {
    return isLngLatInsideMultiPolygon(lng, lat, geometry);
  }
  return false;
}

export function isLngLatOutsidePolygon(
  lngLat: readonly [number, number],
  geometry: Polygon | MultiPolygon | null | undefined
): boolean {
  if (!geometry) return false;
  return !isLngLatInsidePolygonalGeometry(lngLat, geometry);
}

export function isMapLngLatOutsidePolygon(
  lngLat: { lng: number; lat: number },
  geometry: Polygon | MultiPolygon | null | undefined
): boolean {
  return isLngLatOutsidePolygon([lngLat.lng, lngLat.lat], geometry);
}

/** Centroid of a LineString — used for mock AOI circuit inclusion. */
export function lineStringCentroid(
  coordinates: Position[]
): [number, number] | null {
  if (coordinates.length === 0) return null;
  let sumLng = 0;
  let sumLat = 0;
  for (const c of coordinates) {
    sumLng += Number(c[0]);
    sumLat += Number(c[1]);
  }
  return [sumLng / coordinates.length, sumLat / coordinates.length];
}
