import { useCallback, useEffect, useRef, useState } from "react";
import type { InteractionMode } from "@study/core";
import type { Map, MapMouseEvent } from "maplibre-gl";
import type { FeatureCollection } from "geojson";
import {
  attachClickHandler,
  CONFIG_OPTIONS,
  circuitsInAoi,
  computeMockRenderStrategy,
  fetchGeoJson,
  initStudyMap,
  loadMapConfig,
  regionsUrl,
  circuitsUrl,
  circuitsOffsetUrl,
  simplifyAoiRing,
  updateAoiSource,
  updateCircuitSource,
} from "./map/studyMap";

const AUTH_TENANT = "utility-alpha";

export default function App() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const circuitsRef = useRef<FeatureCollection | null>(null);

  const [mode, setMode] = useState<InteractionMode>("hierarchyExplore");
  const [subRegion, setSubRegion] = useState("");
  const [circuit, setCircuit] = useState("");
  const [configIdx, setConfigIdx] = useState(0);
  const [useOffsetCircuits, setUseOffsetCircuits] = useState(false);
  const [circuitsOnTop, setCircuitsOnTop] = useState(true);
  const [drawingAoi, setDrawingAoi] = useState(false);
  const [aoiPoints, setAoiPoints] = useState<[number, number][]>([]);
  const [probeLog, setProbeLog] = useState("Click the map to probe…");
  const [taxonomyHint, setTaxonomyHint] = useState("(none)");
  const [configWarnings, setConfigWarnings] = useState<string[]>([]);
  const [tilesetTenantId, setTilesetTenantId] = useState("utility-alpha");
  const [aoiCircuits, setAoiCircuits] = useState<string[]>([]);
  const [largeAoiMode, setLargeAoiMode] = useState(false);

  const renderStrategy = computeMockRenderStrategy(
    largeAoiMode ? 850 : aoiCircuits.length || 3
  );

  const reloadConfig = useCallback(async (idx: number) => {
    const opt = CONFIG_OPTIONS[idx];
    if (!opt) return;
    const { tilesetTenantId: tid, warnings } = await loadMapConfig(
      opt.url,
      AUTH_TENANT
    );
    setTilesetTenantId(tid);
    setConfigWarnings(warnings);
  }, []);

  useEffect(() => {
    reloadConfig(configIdx);
  }, [configIdx, reloadConfig]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    let detachClick = () => {};

    Promise.all([fetchGeoJson(regionsUrl), fetchGeoJson(circuitsUrl)]).then(
      ([regions, circuits]) => {
        circuitsRef.current = circuits;

        mapRef.current?.remove();

        initStudyMap(
          mapContainerRef.current!,
          regions,
          circuits,
          circuitsOnTop,
          (readyMap) => {
            mapRef.current = readyMap;
            detachClick = attachClickHandler(readyMap, {
              mode,
              subRegion,
              circuit,
              configWarnings,
              renderStrategy,
              onProbe: (log, hint) => {
                setProbeLog(log);
                setTaxonomyHint(hint);
              },
            });
          }
        );
      }
    );

    return () => {
      detachClick();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [circuitsOnTop]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    return attachClickHandler(map, {
      mode,
      subRegion,
      circuit,
      configWarnings,
      renderStrategy,
      onProbe: (log, hint) => {
        setProbeLog(log);
        setTaxonomyHint(hint);
      },
    });
  }, [mode, subRegion, circuit, configWarnings, renderStrategy]);

  useEffect(() => {
    const map = mapRef.current;
    const circuits = circuitsRef.current;
    if (!map || !circuits) return;
    if (useOffsetCircuits) {
      fetchGeoJson(circuitsOffsetUrl).then((offset) => {
        updateCircuitSource(map, {
          type: "FeatureCollection",
          features: [...circuits.features, ...offset.features],
        });
      });
    } else {
      updateCircuitSource(map, circuits);
    }
  }, [useOffsetCircuits]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !drawingAoi) return;

    const onClick = (e: MapMouseEvent) => {
      setAoiPoints((prev) => [...prev, [e.lngLat.lng, e.lngLat.lat]]);
    };

    map.on("click", onClick);
    return () => map.off("click", onClick);
  }, [drawingAoi]);

  useEffect(() => {
    const map = mapRef.current;
    const circuits = circuitsRef.current;
    if (!map || aoiPoints.length < 3) {
      if (map) updateAoiSource(map, []);
      setAoiCircuits([]);
      return;
    }
    const zoom = map.getZoom();
    const closed = simplifyAoiRing([...aoiPoints, aoiPoints[0]!], zoom);
    updateAoiSource(map, closed);
    if (circuits) {
      setAoiCircuits(circuitsInAoi(closed, circuits));
    }
  }, [aoiPoints]);

  const modeLabel =
    mode === "hierarchyExplore"
      ? "M1 Hierarchy"
      : mode === "networkView"
        ? "M2 Network view"
        : "M3 Full map";

  return (
    <>
      <aside className="sidebar">
        <h1>D+A Study Sandbox</h1>

        <section>
          <label>Interaction mode</label>
          <button
            type="button"
            className={mode === "hierarchyExplore" ? "active" : ""}
            onClick={() => {
              setMode("hierarchyExplore");
              setSubRegion("");
              setCircuit("");
            }}
          >
            M1 — Hierarchy explore
          </button>
          <button
            type="button"
            className={mode === "networkView" ? "active" : ""}
            onClick={() => {
              setMode("networkView");
              setSubRegion("SR1");
            }}
          >
            M2 — Network view (clicks off)
          </button>
          <button
            type="button"
            className={mode === "fullMap" ? "active" : ""}
            onClick={() => {
              setMode("fullMap");
              setSubRegion("");
              setCircuit("");
            }}
          >
            M3 — Full map
          </button>
        </section>

        <section>
          <label>Tenant config simulator</label>
          <select
            value={configIdx}
            onChange={(e) => setConfigIdx(Number(e.target.value))}
          >
            {CONFIG_OPTIONS.map((o, i) => (
              <option key={o.label} value={i}>
                {o.label}
              </option>
            ))}
          </select>
          <div className="probe" style={{ marginTop: 8 }}>
            tilesetTenantId: {tilesetTenantId}
            {"\n"}
            warnings: {configWarnings.join("; ") || "none"}
          </div>
        </section>

        <section>
          <label>Defect injector</label>
          <button type="button" onClick={() => setCircuitsOnTop((v) => !v)}>
            Z-order: circuits {circuitsOnTop ? "on top (T7)" : "below hierarchy"}
          </button>
          <button type="button" onClick={() => setUseOffsetCircuits((v) => !v)}>
            CRS offset circuits: {useOffsetCircuits ? "ON (T3)" : "OFF"}
          </button>
          <button type="button" onClick={() => setLargeAoiMode((v) => !v)}>
            Large AOI (850 circuits): {largeAoiMode ? "ON (T10)" : "OFF"}
          </button>
        </section>

        <section>
          <label>AOI lasso (click map to add vertices)</label>
          <button
            type="button"
            className={drawingAoi ? "active" : ""}
            onClick={() => setDrawingAoi((v) => !v)}
          >
            {drawingAoi ? "Drawing…" : "Start AOI draw"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAoiPoints([]);
              setDrawingAoi(false);
            }}
          >
            Clear AOI
          </button>
          {aoiCircuits.length > 0 && (
            <div className="hint">
              AOI circuits (centroid PIP): {aoiCircuits.join(", ")}
            </div>
          )}
        </section>

        <section>
          <label>Runtime stats</label>
          <div className="probe">
            mode: {modeLabel}
            {"\n"}renderStrategy: {renderStrategy}
            {"\n"}subRegion: {subRegion || "—"}
            {"\n"}circuit: {circuit || "—"}
          </div>
        </section>

        <section>
          <label>Click probe</label>
          <div className="probe">{probeLog}</div>
          <div className="hint">
            Taxonomy:{" "}
            {taxonomyHint === "(none)"
              ? "(none)"
              : taxonomyHint.split(", ").map((t) => (
                  <span key={t} className="badge">
                    {t.trim()}
                  </span>
                ))}
          </div>
        </section>
      </aside>
      <div className="map-wrap">
        <div id="map" ref={mapContainerRef} />
      </div>
    </>
  );
}
