import type { ProbeInput } from "@study/taxonomy";
import { classifyFromProbe, getDefectClass, type DefectClassId } from "@study/taxonomy";

export type ClassifyResult = {
  classes: DefectClassId[];
  details: Array<{ id: DefectClassId; name: string; fixClass: string }>;
};

export function classifyProbe(probe: ProbeInput): ClassifyResult {
  const classes = classifyFromProbe(probe);
  return {
    classes,
    details: classes
      .map((id) => getDefectClass(id))
      .filter(Boolean)
      .map((d) => ({ id: d!.id, name: d!.name, fixClass: d!.fixClass })),
  };
}

export type RuntimeStats = {
  mode: string;
  featureCount: number;
  topFeatureSource?: string;
  topFeatureLayerId?: string;
  topFeatureLayerType?: string;
  renderStrategy?: string;
  zoom: number | null;
  timestamp: string;
};

export function buildRuntimeStats(params: {
  mode: string;
  featureCount: number;
  topFeature?: { source?: string; layerId?: string; layerType?: string };
  renderStrategy?: string;
  zoom?: number | null;
}): RuntimeStats {
  return {
    mode: params.mode,
    featureCount: params.featureCount,
    topFeatureSource: params.topFeature?.source,
    topFeatureLayerId: params.topFeature?.layerId,
    topFeatureLayerType: params.topFeature?.layerType,
    renderStrategy: params.renderStrategy,
    zoom: params.zoom ?? null,
    timestamp: new Date().toISOString(),
  };
}

export function runtimeStatsToProbe(stats: RuntimeStats): ProbeInput {
  return {
    mode: stats.mode,
    topFeatureSource: stats.topFeatureSource,
    topFeatureLayerType: stats.topFeatureLayerType,
    expectedHierarchyClick: stats.mode === "hierarchyExplore",
    renderStrategy: stats.renderStrategy,
  };
}
