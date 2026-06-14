export type DefectClassId =
  | "T1"
  | "T2"
  | "T3"
  | "T4"
  | "T5"
  | "T6"
  | "T7"
  | "T8"
  | "T9"
  | "T10"
  | "T11"
  | "T12"
  | "T13";

export type DefectClass = {
  id: DefectClassId;
  name: string;
  symptom: string;
  rootCause: string;
  inspectionStep: string;
  fixClass: string;
};

export const DEFECT_CLASSES: DefectClass[] = [
  {
    id: "T1",
    name: "Tenant contract",
    symptom: "Wrong region on load; blank tiles; fallback map center",
    rootCause: "Auth tenant_id ≠ CDN config key; tilesetTenantId missing/wrong",
    inspectionStep: "Trace normalizeTenantId → resolveTilesetTenantId; check tenant mismatch warn",
    fixClass: "Update CDN JSON or tilesetTenantId override",
  },
  {
    id: "T2",
    name: "Source-layer contract",
    symptom: "Layer toggle on but nothing draws",
    rootCause: "Tileset source-layer name ≠ code constant",
    inspectionStep: "Compare tileset URL with source-layer in layer config",
    fixClass: "Re-publish tileset or fix code constant",
  },
  {
    id: "T3",
    name: "CRS / projection",
    symptom: "Boundaries and circuits visually offset",
    rootCause: "Source in state plane or wrong EPSG treated as WGS84",
    inspectionStep: "QGIS layer CRS; reprojection preview; control point",
    fixClass: "Re-export EPSG:4326",
  },
  {
    id: "T4",
    name: "Datum shift",
    symptom: "Small consistent offset",
    rootCause: "NAD83 vs WGS84 mix between sources",
    inspectionStep: "QGIS coordinate readout vs survey marker",
    fixClass: "Harmonize datum on export",
  },
  {
    id: "T5",
    name: "Geometry validity",
    symptom: "Missing slivers; drill-down filter misses features",
    rootCause: "Self-intersecting polygon, unclosed ring",
    inspectionStep: "QGIS Fix Geometries; validity checker",
    fixClass: "Repair source shapefile",
  },
  {
    id: "T6",
    name: "Geometry type mismatch",
    symptom: "Click does nothing on visible geometry",
    rootCause: "Line network queried as polygon fill",
    inspectionStep: "Inspect layer type line vs fill; queryRenderedFeatures",
    fixClass: "Line-appropriate selection (buffer or source query)",
  },
  {
    id: "T7",
    name: "Z-order collision",
    symptom: "Circuit popup instead of boundary drill-down",
    rootCause: "Network layer above hierarchy fill in stack",
    inspectionStep: "Log top feature at click point; layer order",
    fixClass: "Reorder layers or mode-gate clicks",
  },
  {
    id: "T8",
    name: "Property key contract",
    symptom: "Hover/selection highlight wrong entity",
    rootCause: "primaryKey ≠ tile attribute",
    inspectionStep: "querySourceFeatures → dump properties",
    fixClass: "Fix tile attributes or filter expressions",
  },
  {
    id: "T9",
    name: "Multi-state suffix",
    symptom: "Circuits missing in one state only",
    rootCause: "Incomplete circuitTileStateSuffixes",
    inspectionStep: "Check map-config suffix list",
    fixClass: "Add state suffixes to config",
  },
  {
    id: "T10",
    name: "Filter / scale limits",
    symptom: "Selection fails for large AOI",
    rootCause: "Map filter literal limits; feature-state switch",
    inspectionStep: "Log render strategy and feature counts",
    fixClass: "Expect feature-state path; verify promoteId",
  },
  {
    id: "T11",
    name: "Polygon topology (AOI)",
    symptom: "Circuits in donut hole wrong included/excluded",
    rootCause: "Point-in-polygon ignores inner rings",
    inspectionStep: "Unit test hole case; visualize rings",
    fixClass: "Hole-aware predicate",
  },
  {
    id: "T12",
    name: "CDN / config 404",
    symptom: "Default fallback map center",
    rootCause: "Map config JSON missing",
    inspectionStep: "HTTP fetch status",
    fixClass: "Upload map-config JSON",
  },
  {
    id: "T13",
    name: "Client/server geometry contract",
    symptom: "AOI results disagree with drawn polygon",
    rootCause: "Backend uses different intersection rule than client",
    inspectionStep: "Compare client polygon with API response schema",
    fixClass: "Align server algorithm or document contract",
  },
];

export function getDefectClass(id: DefectClassId): DefectClass | undefined {
  return DEFECT_CLASSES.find((d) => d.id === id);
}

export type ProbeInput = {
  tenantMismatch?: boolean;
  configNotFound?: boolean;
  wrongTilesetAlias?: boolean;
  missingSuffixes?: boolean;
  topFeatureSource?: string;
  topFeatureLayerType?: string;
  mode?: string;
  expectedHierarchyClick?: boolean;
  renderStrategy?: string;
  geojsonInvalid?: boolean;
  crsSuspect?: boolean;
  aoiServerMismatch?: boolean;
};

export function classifyFromProbe(probe: ProbeInput): DefectClassId[] {
  const matches: DefectClassId[] = [];

  if (probe.configNotFound) matches.push("T12");
  if (probe.tenantMismatch || probe.wrongTilesetAlias) matches.push("T1");
  if (probe.missingSuffixes) matches.push("T9");
  if (probe.geojsonInvalid) matches.push("T5");
  if (probe.crsSuspect) matches.push("T3");
  if (probe.aoiServerMismatch) matches.push("T13");
  if (probe.renderStrategy === "featureState") matches.push("T10");

  if (
    probe.mode === "hierarchyExplore" &&
    probe.expectedHierarchyClick &&
    probe.topFeatureSource &&
    !probe.topFeatureSource.startsWith("level-")
  ) {
    matches.push("T7");
  }

  if (
    probe.topFeatureLayerType === "line" &&
    probe.expectedHierarchyClick
  ) {
    matches.push("T6");
  }

  return [...new Set(matches)];
}
