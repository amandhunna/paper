import type { InteractionMode } from "@study/core";
import {
  resolveClickPolicy,
  isValidLassoRing,
  simplifyLassoRing,
  isLngLatInsidePolygonalGeometry,
  lineStringCentroid,
  computeCircuitStats,
  resolveRenderStrategy,
  setMapConfigForTests,
  isValidMapCenterEntry,
  resolveTilesetTenantId,
} from "@study/core";
import { classifyFromProbe } from "@study/taxonomy";
import maplibregl, { type Map, type MapMouseEvent } from "maplibre-gl";
import type { FeatureCollection, Polygon } from "geojson";

import regionsUrl from "../../../../fixtures/geojson/utility-alpha/regions.geojson?url";
import circuitsUrl from "../../../../fixtures/geojson/utility-alpha/circuits.geojson?url";
import circuitsOffsetUrl from "../../../../fixtures/geojson/utility-alpha/circuits-offset.geojson?url";
import validConfigUrl from "../../../../fixtures/map-config/utility-alpha/map-config.valid.json?url";
import wrongAliasConfigUrl from "../../../../fixtures/map-config/utility-alpha/map-config.wrong-alias.json?url";
import missingSuffixConfigUrl from "../../../../fixtures/map-config/utility-alpha/map-config.missing-suffix.json?url";

export type SandboxState = {
  mode: InteractionMode;
  subRegion: string;
  circuit: string;
  configLabel: string;
  useOffsetCircuits: boolean;
  circuitsOnTop: boolean;
  aoiPoints: [number, number][];
  probeLog: string;
  taxonomyHint: string;
  renderStrategy: string;
  tilesetTenantId: string;
};

export type ConfigOption = {
  label: string;
  url: string;
};

export const CONFIG_OPTIONS: ConfigOption[] = [
  { label: "Valid config", url: validConfigUrl },
  { label: "Wrong tileset alias (T1)", url: wrongAliasConfigUrl },
  { label: "Missing suffixes (T9)", url: missingSuffixConfigUrl },
];

export async function loadMapConfig(
  url: string,
  authTenant: string
): Promise<{ tilesetTenantId: string; warnings: string[] }> {
  const res = await fetch(url);
  const data = await res.json();
  const warnings: string[] = [];
  if (isValidMapCenterEntry(data)) {
    setMapConfigForTests(authTenant, data);
    const tilesetTenantId = resolveTilesetTenantId(authTenant);
    if (data.tilesetTenantId && data.tilesetTenantId !== authTenant) {
      warnings.push(`T1: tilesetTenantId alias "${data.tilesetTenantId}"`);
    }
    if (!data.circuitTileStateSuffixes?.length) {
      warnings.push("T9: circuitTileStateSuffixes missing");
    }
    return { tilesetTenantId, warnings };
  }
  warnings.push("T12: invalid map config");
  return { tilesetTenantId: authTenant, warnings };
}

export function buildProbeLog(
  features: maplibregl.MapGeoJSONFeature[],
  policyAction: string
): string {
  const top = features[0];
  if (!top) return `policy: ${policyAction}\n(no features at point)`;
  return [
    `policy: ${policyAction}`,
    `layer.id: ${top.layer?.id ?? "—"}`,
    `layer.type: ${top.layer?.type ?? "—"}`,
    `source: ${top.source ?? "—"}`,
    `geometry: ${top.geometry?.type ?? "—"}`,
  ].join("\n");
}

export function buildTaxonomyHint(params: {
  mode: InteractionMode;
  topSource?: string;
  topLayerType?: string;
  configWarnings: string[];
  renderStrategy: string;
}): string {
  const classes = classifyFromProbe({
    mode: params.mode,
    topFeatureSource: params.topSource,
    topFeatureLayerType: params.topLayerType,
    expectedHierarchyClick: params.mode === "hierarchyExplore",
    renderStrategy: params.renderStrategy,
    wrongTilesetAlias: params.configWarnings.some((w) => w.startsWith("T1")),
    missingSuffixes: params.configWarnings.some((w) => w.startsWith("T9")),
  });
  return classes.length ? classes.join(", ") : "(none)";
}

export function computeMockRenderStrategy(circuitCount: number): string {
  const stats = computeCircuitStats([circuitCount]);
  return resolveRenderStrategy(stats);
}

export function circuitsInAoi(
  aoiRing: [number, number][],
  circuits: FeatureCollection
): string[] {
  if (!isValidLassoRing(aoiRing)) return [];
  const polygon: Polygon = {
    type: "Polygon",
    coordinates: [aoiRing],
  };
  const ids: string[] = [];
  for (const f of circuits.features) {
    if (f.geometry?.type !== "LineString") continue;
    const centroid = lineStringCentroid(f.geometry.coordinates);
    if (!centroid) continue;
    if (isLngLatInsidePolygonalGeometry(centroid, polygon)) {
      const id = f.properties?.circuit_id;
      if (typeof id === "string") ids.push(id);
    }
  }
  return ids;
}

export function initStudyMap(
  container: HTMLElement,
  regions: FeatureCollection,
  circuits: FeatureCollection,
  circuitsOnTop: boolean,
  onReady: (map: Map) => void
): Map {
  const map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {},
      layers: [],
    },
    center: [-93.5, 33.2],
    zoom: 8,
  });

  map.on("load", () => {
    map.addSource("osm", {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap",
    });
    map.addLayer({
      id: "osm",
      type: "raster",
      source: "osm",
    });

    map.addSource("level-2-source-1", { type: "geojson", data: regions });
    map.addSource("network-circuits", { type: "geojson", data: circuits });

    const hierarchyLayers = [
      {
        id: "level-2-fill-1",
        type: "fill" as const,
        source: "level-2-source-1",
        paint: { "fill-color": "#3d6ea8", "fill-opacity": 0.25 },
      },
      {
        id: "level-2-boundary-1",
        type: "line" as const,
        source: "level-2-source-1",
        paint: { "line-color": "#5a9fd4", "line-width": 2 },
      },
    ];

    const networkLayers = [
      {
        id: "network-circuits-line",
        type: "line" as const,
        source: "network-circuits",
        paint: { "line-color": "#f4a261", "line-width": 4 },
      },
    ];

    const aoiLayers = [
      {
        id: "aoi-fill",
        type: "fill" as const,
        source: "aoi-source",
        paint: { "fill-color": "#e76f51", "fill-opacity": 0.2 },
      },
      {
        id: "aoi-line",
        type: "line" as const,
        source: "aoi-source",
        paint: { "line-color": "#e76f51", "line-width": 2, "line-dasharray": [2, 2] },
      },
    ];

    map.addSource("aoi-source", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] },
    });

    const stack = circuitsOnTop
      ? [...hierarchyLayers, ...networkLayers, ...aoiLayers]
      : [...networkLayers, ...hierarchyLayers, ...aoiLayers];

    for (const layer of stack) {
      map.addLayer(layer);
    }

    onReady(map);
  });

  return map;
}

export function updateCircuitSource(map: Map, circuits: FeatureCollection): void {
  const src = map.getSource("network-circuits") as maplibregl.GeoJSONSource;
  src?.setData(circuits);
}

export function updateAoiSource(map: Map, ring: [number, number][]): void {
  const src = map.getSource("aoi-source") as maplibregl.GeoJSONSource;
  if (!ring.length) {
    src?.setData({ type: "FeatureCollection", features: [] });
    return;
  }
  src?.setData({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [ring] },
      },
    ],
  });
}

export function simplifyAoiRing(
  ring: [number, number][],
  zoom: number
): [number, number][] {
  return simplifyLassoRing(ring, zoom) as [number, number][];
}

export type ClickHandlerContext = {
  mode: InteractionMode;
  subRegion: string;
  circuit: string;
  onProbe: (log: string, hint: string) => void;
  configWarnings: string[];
  renderStrategy: string;
};

export function attachClickHandler(
  map: Map,
  ctx: ClickHandlerContext
): () => void {
  const handler = (e: MapMouseEvent) => {
    const features = map.queryRenderedFeatures(e.point);
    const policy = resolveClickPolicy({
      mode: ctx.mode,
      hierarchy: { subRegion: ctx.subRegion, circuit: ctx.circuit },
      event: {
        features: features.map((f) => ({
          source: f.source,
          layer: { id: f.layer?.id, type: f.layer?.type },
          geometry: { type: f.geometry?.type },
        })),
      },
    });

    const log = buildProbeLog(features, policy.action);
    const hint = buildTaxonomyHint({
      mode: ctx.mode,
      topSource: features[0]?.source,
      topLayerType: features[0]?.layer?.type,
      configWarnings: ctx.configWarnings,
      renderStrategy: ctx.renderStrategy,
    });
    ctx.onProbe(log, hint);
  };

  map.on("click", handler);
  return () => {
    map.off("click", handler);
  };
}

export async function fetchGeoJson(url: string): Promise<FeatureCollection> {
  const res = await fetch(url);
  return res.json() as Promise<FeatureCollection>;
}

export { regionsUrl, circuitsUrl, circuitsOffsetUrl };
