"use client";

import * as React from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Map as MLMap,
  Marker,
  LngLatBounds,
  setWorkerUrl,
  type GeoJSONSource,
} from "maplibre-gl";
import {
  CATEGORY_ICONS,
  type LngLat,
  type RouteCategory,
} from "@/lib/data/routes";
import { useLanguage } from "@/lib/i18n";
import { cn } from "cn";

export interface MapStop {
  id: string;
  name: string;
  coordinates: LngLat;
  category: RouteCategory;
}

interface MapViewProps {
  center: LngLat;
  zoom?: number;
  stops: MapStop[];
  routeGeometry?: LngLat[] | null;
  routeLoading?: boolean;
  activeStopId?: string | null;
  onMarkerClick?: (stopIndex: number) => void;
  fitToStops?: boolean;
  interactive?: boolean;
  className?: string;
}

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const ROUTE_COLOR = "#38bdf8";
const ROUTE_CASING = "#071426";
const ROUTE_GLOW = "#38bdf8";

type MarkerTone = "active" | "start" | "destination" | "stop";

const MARKER_TONES: Record<
  MarkerTone,
  { background: string; border: string; color: string; shadow: string }
> = {
  active: {
    background: "rgba(56, 189, 248, 0.9)",
    border: "rgba(186, 230, 253, 0.9)",
    color: "#04121f",
    shadow:
      "0 0 0 4px rgba(56, 189, 248, 0.18), 0 8px 26px -6px rgba(56, 189, 248, 0.85)",
  },
  start: {
    background: "rgba(245, 195, 107, 0.88)",
    border: "rgba(253, 230, 180, 0.85)",
    color: "#2a1a06",
    shadow: "0 8px 24px -8px rgba(245, 195, 107, 0.75)",
  },
  destination: {
    background: "rgba(240, 138, 93, 0.9)",
    border: "rgba(255, 205, 180, 0.85)",
    color: "#2a0f06",
    shadow: "0 8px 24px -8px rgba(240, 138, 93, 0.8)",
  },
  stop: {
    background: "rgba(9, 22, 40, 0.72)",
    border: "rgba(186, 230, 253, 0.45)",
    color: "#eaf3ff",
    shadow: "0 8px 22px -10px rgba(0, 0, 0, 0.9)",
  },
};

let workerUrlConfigured = false;
function ensureWorkerUrl() {
  if (!workerUrlConfigured) {
    setWorkerUrl("/maplibre-gl-worker.mjs");
    workerUrlConfigured = true;
  }
}

function ensureRouteLayers(map: MLMap) {
  const sourceId = "route-line";
  const layerId = "route-line-layer";
  if (map.getSource(sourceId)) return;

  map.addSource(sourceId, {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: [] },
    },
  });
  map.addLayer({
    id: `${layerId}-glow`,
    type: "line",
    source: sourceId,
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": ROUTE_GLOW,
      "line-width": 18,
      "line-opacity": 0.16,
      "line-blur": 10,
    },
  });
  map.addLayer({
    id: `${layerId}-casing`,
    type: "line",
    source: sourceId,
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": ROUTE_CASING,
      "line-width": 10,
      "line-opacity": 0.9,
    },
  });
  map.addLayer({
    id: layerId,
    type: "line",
    source: sourceId,
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": ROUTE_COLOR,
      "line-width": 5,
      "line-opacity": 0.98,
    },
  });
}

function createMarkerElement(
  stop: MapStop,
  index: number,
  total: number,
  isActive: boolean,
) {
  const isFirst = index === 0;
  const isLast = index === total - 1 && total > 1;
  const tone: MarkerTone = isActive
    ? "active"
    : isFirst
      ? "start"
      : isLast
        ? "destination"
        : "stop";
  const palette = MARKER_TONES[tone];

  const el = document.createElement("button");
  el.type = "button";
  el.className = "walkma-marker";
  el.setAttribute("aria-label", stop.name);
  el.title = stop.name;
  if (isActive) el.setAttribute("aria-current", "step");

  Object.assign(el.style, {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 10px",
    border: `1px solid ${palette.border}`,
    borderRadius: "9999px",
    background: palette.background,
    color: palette.color,
    boxShadow: palette.shadow,
    fontFamily: "inherit",
    fontSize: "12px",
    fontWeight: "700",
    lineHeight: "1",
    letterSpacing: "0.02em",
    cursor: "pointer",
    transition: "box-shadow 250ms ease, filter 250ms ease",
  });
  el.style.setProperty("backdrop-filter", "blur(14px)");
  el.style.setProperty("-webkit-backdrop-filter", "blur(14px)");

  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = isActive
    ? "◉"
    : isFirst
      ? "▶"
      : isLast
        ? "🏁"
        : CATEGORY_ICONS[stop.category];

  const number = document.createElement("span");
  number.textContent = String(index + 1);
  number.style.fontVariantNumeric = "tabular-nums";

  el.append(icon, number);
  return el;
}

export function MapView({
  center,
  zoom = 14,
  stops,
  routeGeometry,
  routeLoading = false,
  activeStopId,
  onMarkerClick,
  fitToStops = false,
  interactive = true,
  className,
}: MapViewProps) {
  const { t } = useLanguage();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<MLMap | null>(null);
  const markersRef = React.useRef<Marker[]>([]);
  const fitKeyRef = React.useRef<string | null>(null);
  const onMarkerClickRef = React.useRef(onMarkerClick);
  const [loaded, setLoaded] = React.useState(false);
  const [mapError, setMapError] = React.useState(false);

  React.useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
  }, [onMarkerClick]);

  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    ensureWorkerUrl();
    const map = new MLMap({
      container: containerRef.current,
      style: STYLE_URL,
      center,
      zoom,
      interactive,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.on("load", () => setLoaded(true));
    map.on("error", () => {
      if (!map.isStyleLoaded()) setMapError(true);
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  const centerKey = `${center[0]},${center[1]}`;
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const [lng, lat] = centerKey.split(",").map(Number);
    map.setCenter([lng, lat]);
  }, [centerKey]);

  React.useEffect(() => {
    mapRef.current?.setZoom(zoom);
  }, [zoom]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    const sourceId = "route-line";
    const geometry =
      routeGeometry && routeGeometry.length > 1 ? routeGeometry : null;

    if (geometry) {
      ensureRouteLayers(map);
      const source = map.getSource(sourceId) as GeoJSONSource;
      source.setData({
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: geometry },
      });
    } else {
      const source = map.getSource(sourceId) as GeoJSONSource | undefined;
      source?.setData({
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: [] },
      });
    }

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    stops.forEach((stop, index) => {
      const el = createMarkerElement(
        stop,
        index,
        stops.length,
        stop.id === activeStopId,
      );
      el.addEventListener("click", () => onMarkerClickRef.current?.(index));

      const marker = new Marker({ element: el })
        .setLngLat(stop.coordinates)
        .addTo(map);
      markersRef.current.push(marker);
    });

    const stopsKey = stops
      .map((stop) => `${stop.id}:${stop.coordinates.join(",")}`)
      .join("|");
    const geometryKey = geometry
      ? `${geometry.length}:${geometry[0].join(",")}:${geometry[geometry.length - 1].join(",")}`
      : "none";
    const fitKey = `${fitToStops ? "fit" : "free"}::${stopsKey}::${geometryKey}`;

    if (fitToStops && stops.length > 1) {
      const boundsCoordinates =
        geometry ?? stops.map((stop) => stop.coordinates);
      const bounds = boundsCoordinates.reduce(
        (acc, coord) => acc.extend(coord as [number, number]),
        new LngLatBounds(
          boundsCoordinates[0] as [number, number],
          boundsCoordinates[0] as [number, number],
        ),
      );
      if (fitKeyRef.current !== fitKey) {
        map.fitBounds(bounds, {
          padding: 80,
          maxZoom: 16,
          duration: 900,
          essential: true,
        });
      }
    }
    fitKeyRef.current = fitKey;
  }, [loaded, stops, activeStopId, routeGeometry, fitToStops]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !activeStopId) return;
    const stop = stops.find((s) => s.id === activeStopId);
    if (stop) {
      map.flyTo({
        center: stop.coordinates,
        zoom: 16,
        duration: 1400,
        curve: 1.4,
        essential: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStopId]);

  const activeStop = stops.find((stop) => stop.id === activeStopId);

  return (
    <div className={cn("relative size-full overflow-hidden", className)}>
      <div ref={containerRef} className="size-full" />

      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="glass-panel absolute start-3 top-3 flex items-center gap-2.5 rounded-2xl px-3 py-2">
          <span className="size-2 rounded-full bg-cyan shadow-[0_0_12px_2px_rgba(56,189,248,0.65)]" />
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {t("route.walkingRoute")}
          </span>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[0.65rem] font-semibold tabular-nums text-foreground ring-1 ring-white/10">
            {stops.length} {t("route.stops")}
          </span>
        </div>

        <div className="glass-panel absolute bottom-3 start-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl px-3 py-2 text-[0.65rem] font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-gold shadow-[0_0_10px_rgba(245,195,107,0.6)]" />
            {t("route.routeStart")}
          </span>
          {activeStop && (
            <span className="flex items-center gap-1.5 text-foreground">
              <span className="size-2 rounded-full bg-cyan shadow-[0_0_10px_rgba(56,189,248,0.7)]" />
              <span className="max-w-[8rem] truncate">{activeStop.name}</span>
            </span>
          )}
          <span className="hidden items-center gap-1.5 sm:flex">
            <span className="size-2 rounded-full bg-white/20 ring-1 ring-white/40" />
            {t("route.stops")}
          </span>
          {stops.length > 1 && (
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-terracotta shadow-[0_0_10px_rgba(240,138,93,0.65)]" />
              {t("route.destination")}
            </span>
          )}
        </div>
      </div>

      {(!loaded || routeLoading) && (
        <div className="glass-scrim pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="pattern-zellij pointer-events-none absolute inset-0 opacity-20" aria-hidden />
          <div className="glass-strong relative flex items-center gap-3 rounded-full px-5 py-3 shadow-[0_0_36px_-12px_rgba(56,189,248,0.6)]">
            <span className="size-4 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
            <span className="text-sm font-medium tracking-wide text-foreground">
              {routeLoading ? t("route.routingLoading") : t("route.mapLoading")}
            </span>
          </div>
        </div>
      )}

      {mapError && (
        <div className="glass-scrim pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="glass-strong max-w-[calc(100%-2rem)] rounded-2xl px-5 py-3 text-center text-sm font-medium text-terracotta shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)]">
            {t("route.mapError")}
          </div>
        </div>
      )}
    </div>
  );
}
