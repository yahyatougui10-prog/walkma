"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MapView, type MapStop } from "@/components/map/map-view";
import { RouteCard } from "@/components/route/route-card";
import { fetchWalkingRoute } from "@/lib/osrm";
import { useLanguage } from "@/lib/i18n";
import {
  CITIES,
  getRoutesByCity,
  CATEGORY_ICONS,
  type CityId,
  type RouteCategory,
  type Difficulty,
  type LngLat,
  type WalkRoute,
} from "@/lib/data/routes";

const CATEGORIES: RouteCategory[] = [
  "history",
  "food",
  "art",
  "nature",
  "cafes",
];
const DIFFICULTIES: Difficulty[] = ["easy", "moderate", "challenging"];
const DURATIONS = ["any", "short", "medium", "long"] as const;
type DurationFilter = (typeof DURATIONS)[number];

const TRIGGER_CLASS =
  "h-9 rounded-full border-white/10 bg-white/5 text-foreground hover:border-cyan/30 hover:bg-cyan/10";
const CONTENT_CLASS =
  "glass-strong border-white/10 text-foreground ring-1 ring-cyan/15";

function matchesDuration(route: WalkRoute, filter: DurationFilter): boolean {
  switch (filter) {
    case "short":
      return route.durationMin < 60;
    case "medium":
      return route.durationMin >= 60 && route.durationMin <= 120;
    case "long":
      return route.durationMin > 120;
    default:
      return true;
  }
}

export function ExploreClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const cityParam = searchParams.get("city") ?? "marrakech";
  const [cityId, setCityId] = React.useState<CityId>(
    CITIES.some((c) => c.id === cityParam) ? (cityParam as CityId) : "marrakech",
  );
  const [category, setCategory] = React.useState<RouteCategory | "all">("all");
  const [duration, setDuration] = React.useState<DurationFilter>("any");
  const [difficulty, setDifficulty] = React.useState<Difficulty | "all">("all");
  const [focusedRouteId, setFocusedRouteId] = React.useState<string | null>(
    null,
  );
  const [geometryState, setGeometryState] = React.useState<{
    key: string;
    geometry: LngLat[] | null;
    loading: boolean;
  }>({ key: "", geometry: null, loading: false });

  const lastCityParamRef = React.useRef(cityParam);
  React.useEffect(() => {
    if (cityParam === lastCityParamRef.current) return;
    lastCityParamRef.current = cityParam;
    const next = CITIES.some((c) => c.id === cityParam)
      ? (cityParam as CityId)
      : "marrakech";
    setCityId(next);
  }, [cityParam]);

  React.useEffect(() => {
    router.replace(`/explore?city=${cityId}`, { scroll: false });
  }, [cityId, router]);

  const city = CITIES.find((c) => c.id === cityId)!;
  const cityRoutes = getRoutesByCity(cityId);

  const filtered = React.useMemo(
    () =>
      cityRoutes.filter(
        (route) =>
          (category === "all" || route.category === category) &&
          matchesDuration(route, duration) &&
          (difficulty === "all" || route.difficulty === difficulty),
      ),
    [cityRoutes, category, duration, difficulty],
  );

  const focusedRoute = focusedRouteId
    ? cityRoutes.find((route) => route.id === focusedRouteId)
    : null;

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!focusedRoute || focusedRoute.stops.length < 2) {
        if (!cancelled) {
          setGeometryState({ key: "", geometry: null, loading: false });
        }
        return;
      }
      try {
        const result = await fetchWalkingRoute(
          focusedRoute.stops.map((stop) => stop.coordinates),
        );
        if (!cancelled) {
          setGeometryState({
            key: focusedRoute.id,
            geometry: result.coordinates,
            loading: false,
          });
        }
      } catch {
        if (!cancelled) {
          setGeometryState({
            key: focusedRoute.id,
            geometry: null,
            loading: false,
          });
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [focusedRoute]);

  const geometryResult =
    geometryState.key === (focusedRoute?.id ?? "") ? geometryState : null;
  const focusedGeometry = geometryResult?.geometry ?? null;
  const geometryLoading = Boolean(focusedRoute) && (!geometryResult || geometryResult.loading);

  const mapStops: MapStop[] = React.useMemo(() => {
    if (focusedRoute) {
      return focusedRoute.stops.map((stop) => ({
        id: stop.id,
        name: stop.name,
        coordinates: stop.coordinates,
        category: stop.category,
      }));
    }
    return filtered.map((route) => ({
      id: route.id,
      name: route.title,
      coordinates: route.stops[0].coordinates,
      category: route.category,
    }));
  }, [focusedRoute, filtered]);

  const filtersActive =
    category !== "all" || duration !== "any" || difficulty !== "all";

  const resetFilters = () => {
    setCategory("all");
    setDuration("any");
    setDifficulty("all");
    setFocusedRouteId(null);
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative overflow-hidden border-b border-white/10">
        <div className="pattern-khatim absolute inset-0 opacity-20" aria-hidden />
        <div
          className="pointer-events-none absolute -start-24 -top-32 size-80 rounded-full bg-cyan/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -end-24 bottom-0 size-64 rounded-full bg-terracotta/10 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
          <h1 className="heading text-4xl font-bold text-foreground glow-text">
            {t("explore.title")}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span className="font-arabic text-terracotta" dir="rtl">
              {city.nameAr}
            </span>
            <span className="font-medium text-terracotta">{city.name}</span>
            <span aria-hidden className="text-white/25">
              ·
            </span>
            <span>{city.tagline}</span>
          </p>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(320px,420px)_1fr]">
        <div className="flex flex-col gap-4">
          <div className="glass-panel flex flex-wrap items-center gap-2 rounded-2xl p-2.5">
            <Select
              value={cityId}
              onValueChange={(value) => {
                setCityId(value as CityId);
                setFocusedRouteId(null);
              }}
            >
              <SelectTrigger
                className={TRIGGER_CLASS}
                aria-label={t("common.city")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={CONTENT_CLASS}>
                {CITIES.map((c) => (
                  <SelectItem key={c.id} value={c.id} disabled={!c.hasRoutes}>
                    {c.hasRoutes ? "" : "🔒 "}
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={category}
              onValueChange={(value) =>
                setCategory(value as RouteCategory | "all")
              }
            >
              <SelectTrigger
                className={TRIGGER_CLASS}
                aria-label={t("explore.category")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={CONTENT_CLASS}>
                <SelectItem value="all">
                  {CATEGORY_ICONS.history} {t("category.all")}
                </SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_ICONS[cat]} {t(`category.${cat}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={duration}
              onValueChange={(value) => setDuration(value as DurationFilter)}
            >
              <SelectTrigger
                className={TRIGGER_CLASS}
                aria-label={t("explore.duration")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={CONTENT_CLASS}>
                {DURATIONS.map((dur) => (
                  <SelectItem key={dur} value={dur}>
                    {t(`duration.${dur}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={difficulty}
              onValueChange={(value) =>
                setDifficulty(value as Difficulty | "all")
              }
            >
              <SelectTrigger
                className={TRIGGER_CLASS}
                aria-label={t("explore.difficulty")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={CONTENT_CLASS}>
                <SelectItem value="all">{t("category.all")}</SelectItem>
                {DIFFICULTIES.map((diff) => (
                  <SelectItem key={diff} value={diff}>
                    {t(`difficulty.${diff}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {filtersActive && (
              <Button
                variant="ghost"
                size="lg"
                onClick={resetFilters}
                className="h-9 rounded-full text-terracotta hover:bg-terracotta/10 hover:text-foreground"
              >
                {t("explore.reset")}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="glass-chip rounded-full px-3 py-1 text-xs font-semibold tabular-nums text-cyan ring-1 ring-cyan/20">
              {filtered.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("explore.results")}
            </span>
          </div>

          <div className="flex flex-col gap-4 pb-8">
            {filtered.length > 0 ? (
              filtered.map((route, index) => (
                <div
                  key={route.id}
                  onMouseEnter={() => setFocusedRouteId(route.id)}
                  onFocus={() => setFocusedRouteId(route.id)}
                  onMouseLeave={() => setFocusedRouteId(null)}
                >
                  <RouteCard route={route} index={index} />
                </div>
              ))
            ) : (
              <div className="glass-panel rounded-2xl border border-dashed border-cyan/25 p-10 text-center text-muted-foreground">
                {cityRoutes.length === 0
                  ? t("explore.noRoutesCity")
                  : t("explore.noResults")}
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel glow-border relative h-[420px] overflow-hidden rounded-3xl shadow-[0_30px_80px_-40px_rgba(56,189,248,0.45)] lg:sticky lg:top-[calc(var(--navbar-height)+1.5rem)] lg:h-[calc(100vh-12rem)]">
          <MapView
            center={city.coordinates}
            zoom={city.zoom}
            stops={mapStops}
            routeGeometry={focusedGeometry}
            routeLoading={geometryLoading}
            fitToStops={Boolean(focusedRoute)}
            onMarkerClick={
              focusedRoute
                ? (index) => {
                    router.push(`/routes/${focusedRoute.id}?stop=${index}`);
                  }
                : (index) => {
                    router.push(`/routes/${filtered[index]?.id ?? ""}`);
                  }
            }
          />
          {focusedRoute && (
            <div className="glass-strong pointer-events-none absolute start-3 top-16 max-w-[calc(100%-1.5rem)] truncate rounded-full px-4 py-2 text-sm font-medium text-foreground ring-1 ring-cyan/20">
              {focusedRoute.title}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
