// Extracted pattern from production utility map platform; sanitized for research.

export type LayerClickFeature = {
  source?: string;
  layer?: { id?: string; type?: string };
  geometry?: { type?: string };
  properties?: Record<string, unknown>;
};

export type LayerClickEvent = {
  features?: LayerClickFeature[];
  lngLat?: { lng: number; lat: number };
  point?: { x: number; y: number };
};

export type HierarchyFilters = {
  subRegion?: string;
  circuit?: string;
};

export type InteractionMode = "hierarchyExplore" | "networkView" | "fullMap";

/** True when hierarchy boundary layers were clicked (state / region / subregion). */
export function isHierarchySourceClick(event?: LayerClickEvent): boolean {
  const source = event?.features?.[0]?.source;
  return typeof source === "string" && source.startsWith("level-");
}

/**
 * Network-only view — subregion (or deeper) selected; circuit lines shown.
 * Feature clicks disabled; AOI lasso/draw remains available.
 */
export function isNetworkViewActive(hierarchy: HierarchyFilters): boolean {
  const subRegion = hierarchy.subRegion?.trim() ?? "";
  const circuit = hierarchy.circuit?.trim() ?? "";
  return subRegion !== "" || circuit !== "";
}

export type ClickPolicyInput = {
  mode: InteractionMode;
  hierarchy: HierarchyFilters;
  event?: LayerClickEvent;
};

export type ClickPolicyResult =
  | { action: "none" }
  | { action: "drillDown"; event: LayerClickEvent }
  | { action: "fullHandler"; event: LayerClickEvent };

/**
 * Mode-aware click policy for mixed line–polygon maps (M1 / M2 / M3).
 */
export function resolveClickPolicy(input: ClickPolicyInput): ClickPolicyResult {
  const { mode, hierarchy, event } = input;
  if (!event) return { action: "none" };

  if (mode === "hierarchyExplore") {
    if (isNetworkViewActive(hierarchy)) return { action: "none" };
    if (isHierarchySourceClick(event)) return { action: "drillDown", event };
    return { action: "none" };
  }

  if (mode === "networkView") {
    return { action: "none" };
  }

  return { action: "fullHandler", event };
}
