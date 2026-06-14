// Extracted pattern from production utility map platform; sanitized for research.

export type MapCenterEntry = {
  longitude: number;
  latitude: number;
  zoom: number;
  minzoom?: number;
  maxzoom?: number;
  tilesetTenantId?: string;
  circuitTileStateSuffixes?: string[];
};

export const FALLBACK_MAP_CENTER: MapCenterEntry = {
  longitude: -92.0177,
  latitude: 32.8149,
  zoom: 5.8,
  minzoom: 5,
  maxzoom: 22,
};

/** Auth tenant_id for CDN config keys: strip env suffixes only (keep `_` as-is). */
export function normalizeTenantId(tenantId: string): string {
  return String(tenantId ?? "")
    .trim()
    .replaceAll("-dev", "")
    .replaceAll("-qa", "")
    .replaceAll("_dev", "")
    .replaceAll("_qa", "");
}

let loadedTenantKey: string | null = null;
let loadedMapCenter: MapCenterEntry | null = null;

export function setMapConfigForTests(tenantKey: string, entry: MapCenterEntry): void {
  loadedTenantKey = tenantKey.trim();
  loadedMapCenter = { ...entry };
}

export function clearMapConfigForTests(): void {
  loadedTenantKey = null;
  loadedMapCenter = null;
}

export function isValidMapCenterEntry(data: unknown): data is MapCenterEntry {
  if (!data || typeof data !== "object") return false;
  const entry = data as MapCenterEntry;
  return (
    typeof entry.longitude === "number" &&
    typeof entry.latitude === "number" &&
    typeof entry.zoom === "number"
  );
}

export function resolveMapCenterEntry(tenantKey: string): MapCenterEntry {
  const normalizedKey = tenantKey.trim();
  if (
    loadedMapCenter &&
    loadedTenantKey !== null &&
    normalizedKey === loadedTenantKey
  ) {
    return { ...loadedMapCenter };
  }
  return { ...FALLBACK_MAP_CENTER };
}

export function resolveTilesetTenantId(tenantKey: string): string {
  const entry = resolveMapCenterEntry(tenantKey);
  const alias = entry.tilesetTenantId?.trim();
  if (alias) return alias;
  return normalizeTenantId(tenantKey);
}

export function buildCircuitTileSourceId(
  tenantId: string,
  stateSuffix: string
): string {
  const tenant = normalizeTenantId(tenantId);
  if (!tenant) throw new Error("buildCircuitTileSourceId requires non-empty tenant");
  const suffix = stateSuffix.trim().toLowerCase();
  return suffix ? `${tenant}_circuits_${suffix}` : `${tenant}_circuits`;
}

export function resolveCircuitTileStateSuffixes(
  tenantKey: string
): readonly string[] {
  const entry = resolveMapCenterEntry(tenantKey);
  const fromConfig = entry.circuitTileStateSuffixes;
  if (Array.isArray(fromConfig) && fromConfig.length > 0) {
    return fromConfig.map((s) => s.trim().toLowerCase()).filter(Boolean);
  }
  return [""];
}
