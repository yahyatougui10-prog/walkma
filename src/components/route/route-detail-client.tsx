"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  ClockIcon,
  MapPinIcon,
  FootprintsIcon,
  FlagIcon,
  PlayIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  XIcon,
  PlusIcon,
  NavigationIcon,
  AlertTriangleIcon,
  FootprintsIcon as StepsIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapView } from "@/components/map/map-view";
import { AudioGuide } from "@/components/route/audio-guide";
import { ShareRoute } from "@/components/route/share-route";
import { WalkPortrait } from "@/components/route/walk-portrait";
import { LanguageSelector } from "@/components/language-selector";
import { StarRating } from "@/components/route/star-rating";
import { useLanguage, SPEECH_LANG } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { getStopImageUrl } from "@/lib/gallery";
import { fetchWalkingRoute, type OsrmRoute } from "@/lib/osrm";
import {
  getCity,
  getRoutesByCity,
  CATEGORY_ICONS,
  estimateSteps,
  type WalkRoute,
  type RouteStop,
} from "@/lib/data/routes";

function formatDistance(meters: number, t: (key: string) => string) {
  if (meters < 1000) return `${meters} ${t("common.m")}`;
  return `${(meters / 1000).toFixed(1)} ${t("common.km")}`;
}

function formatDuration(seconds: number, t: (key: string) => string) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} ${t("common.min")}`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} ${t("common.min")}`;
}

export function RouteDetailClient({ route }: { route: WalkRoute }) {
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const { completeWalk, completedWalks } = useAuth();

  const initialStopIndex = React.useMemo(() => {
    const stopParam = searchParams.get("stop");
    const index = stopParam ? Number(stopParam) : NaN;
    if (Number.isNaN(index)) return 0;
    return Math.max(0, Math.min(Math.floor(index), route.stops.length - 1));
  }, [searchParams, route.stops.length]);

  const stopParam = searchParams.get("stop");
  const lastStopParamRef = React.useRef(stopParam);

  const [itineraryIds, setItineraryIds] = React.useState<string[]>(() =>
    route.stops.map((stop) => stop.id),
  );
  const [activeStopId, setActiveStopId] = React.useState<string | null>(
    () => route.stops[initialStopIndex]?.id ?? null,
  );

  React.useEffect(() => {
    if (stopParam === lastStopParamRef.current) return;
    lastStopParamRef.current = stopParam;
    setActiveStopId(route.stops[initialStopIndex]?.id ?? null);
  }, [stopParam, initialStopIndex, route.stops]);
  const [portraitOpen, setPortraitOpen] = React.useState(false);
  const [addStopId, setAddStopId] = React.useState<string | null>(null);

  const city = getCity(route.cityId)!;
  const alreadyCompleted = completedWalks.some((w) => w.routeId === route.id);

  const cityStops = React.useMemo(() => {
    const seen = new Set<string>();
    const stops: RouteStop[] = [];
    for (const cityRoute of getRoutesByCity(route.cityId)) {
      for (const stop of cityRoute.stops) {
        if (!seen.has(stop.id)) {
          seen.add(stop.id);
          stops.push(stop);
        }
      }
    }
    return stops;
  }, [route.cityId]);

  const stopById = React.useCallback(
    (id: string) => cityStops.find((stop) => stop.id === id),
    [cityStops],
  );

  const itineraryStops = React.useMemo(
    () =>
      itineraryIds
        .map((id) => stopById(id))
        .filter((stop): stop is RouteStop => Boolean(stop)),
    [itineraryIds, stopById],
  );

  const addableStops = React.useMemo(
    () => cityStops.filter((stop) => !itineraryIds.includes(stop.id)),
    [cityStops, itineraryIds],
  );

  const [routingState, setRoutingState] = React.useState<{
    key: string;
    route: OsrmRoute | null;
    error: string | null;
    loading: boolean;
  }>({ key: "", route: null, error: null, loading: false });

  const itineraryKey = React.useMemo(
    () => itineraryStops.map((stop) => stop.coordinates.join(",")).join(";"),
    [itineraryStops],
  );

  React.useEffect(() => {
    let cancelled = false;
    const key = itineraryKey;

    const load = async () => {
      try {
        const walked =
          itineraryStops.length < 2
            ? null
            : await fetchWalkingRoute(
                itineraryStops.map((stop) => stop.coordinates),
              );
        if (!cancelled) {
          setRoutingState({ key, route: walked, error: null, loading: false });
        }
      } catch (error: unknown) {
        if (cancelled) return;
        setRoutingState({
          key,
          route: null,
          error:
            error instanceof Error
              ? error.message
              : "The walking route could not be calculated.",
          loading: false,
        });
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [itineraryStops, itineraryKey]);

  const routingResult =
    routingState.key === itineraryKey ? routingState : null;
  const osrmRoute = routingResult?.route ?? null;
  const routing = !routingResult || routingResult.loading;
  const routingError = routingResult?.error ?? null;

  const activeStop =
    activeStopId && itineraryIds.includes(activeStopId)
      ? activeStopId
      : (itineraryStops[0]?.id ?? null);

  const handleSelectStop = React.useCallback(
    (index: number) => {
      setActiveStopId(itineraryStops[index]?.id ?? null);
    },
    [itineraryStops],
  );

  const moveStop = (index: number, direction: -1 | 1) => {
    setItineraryIds((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeStop = (id: string) => {
    setItineraryIds((current) => current.filter((stopId) => stopId !== id));
  };

  const addStop = () => {
    if (!addStopId) return;
    setItineraryIds((current) => [...current, addStopId]);
    const added = stopById(addStopId);
    if (added) toast.success(`${added.name} → ${t("route.walkingRoute")}`);
    setAddStopId(null);
  };

  const speakStop = React.useCallback(
    (index: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window))
        return;
      const stop = itineraryStops[index];
      if (!stop) return;
      window.speechSynthesis.cancel();
      const text =
        language === "fr"
          ? (stop.narrationFr ?? stop.narration)
          : language === "ar"
            ? (stop.narrationAr ?? stop.narration)
            : stop.narration;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG[language];
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
      setActiveStopId(stop.id);
    },
    [itineraryStops, language],
  );

  const mapStops = itineraryStops.map((stop) => ({
    id: stop.id,
    name: stop.name,
    coordinates: stop.coordinates,
    category: stop.category,
  }));

  const totalDistanceM = osrmRoute?.distanceM ?? route.distanceKm * 1000;
  const steps = estimateSteps(totalDistanceM / 1000);
  const walkTimeLabel = osrmRoute
    ? formatDuration(osrmRoute.durationS, t)
    : `${route.durationMin} ${t("common.min")}`;

  const finishWalk = () => {
    completeWalk({
      routeId: route.id,
      cityId: route.cityId,
      stopsVisited: itineraryStops.length,
      totalStops: route.stops.length,
      steps,
    });
    toast.success(t("route.walkCompleted"), {
      description: `${itineraryStops.length} ${t("route.stops")} · ${steps.toLocaleString()} ${t("portrait.steps")}`,
    });
    setPortraitOpen(true);
  };

  const portraitData = {
    routeName: route.title,
    city: { name: city.name, color: city.color },
    steps,
    durationMin: osrmRoute ? Math.round(osrmRoute.durationS / 60) : route.durationMin,
    stopsVisited: itineraryStops.length,
    totalStops: route.stops.length,
    coordinates: itineraryStops.map((s) => s.coordinates),
    labels: {
      steps: t("portrait.steps"),
      duration: t("portrait.duration"),
      stops: t("portrait.stopsVisited"),
      download: t("route.portrait.download"),
      tagline: t("hero.tagline"),
    },
  };

  const shareData = {
    routeName: route.title,
    city: { name: city.name, color: city.color },
    durationMin: osrmRoute ? Math.round(osrmRoute.durationS / 60) : route.durationMin,
    distanceKm: Math.round((totalDistanceM / 100)) / 10,
    rating: route.rating,
    stops: itineraryStops.length,
    coordinates: itineraryStops.map((s) => s.coordinates),
    tagline: t("hero.tagline"),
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
          className="pointer-events-none absolute -end-20 bottom-0 size-64 rounded-full bg-terracotta/10 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              asChild
              className="glass-chip size-9 rounded-full text-foreground hover:border-cyan/30 hover:bg-cyan/10"
            >
              <Link
                href={`/explore?city=${route.cityId}`}
                aria-label={t("route.backToExplore")}
              >
                <ArrowLeftIcon className="rtl:-scale-x-100" />
              </Link>
            </Button>
            <div>
              <h1 className="heading text-3xl font-bold text-foreground glow-text">
                {route.title}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="font-arabic text-terracotta" dir="rtl">
                  {city.nameAr}
                </span>
                <span className="font-medium text-terracotta">{city.name}</span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="size-3.5" />
                  {walkTimeLabel}
                </span>
                <span className="flex items-center gap-1">
                  <MapPinIcon className="size-3.5" />
                  {(totalDistanceM / 1000).toFixed(1)} {t("common.km")}
                </span>
                <span className="flex items-center gap-1">
                  <FootprintsIcon className="size-3.5" />
                  {t(`difficulty.${route.difficulty}`)}
                </span>
                <StarRating rating={route.rating} reviews={route.reviews} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="glass-chip rounded-full">
              <LanguageSelector includeAudioLabel />
            </div>
            <ShareRoute data={shareData} />
            <Button
              size="lg"
              className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] transition-all hover:brightness-110 hover:shadow-[0_0_32px_-4px_rgba(56,189,248,0.85)]"
              onClick={finishWalk}
            >
              <FlagIcon data-icon="inline-start" />
              {t("route.finishWalk")}
            </Button>
          </div>
        </div>
      </div>

      {alreadyCompleted && (
        <div
          className="glass-panel border-b border-terracotta/25 px-4 py-2 text-center text-sm font-medium text-terracotta"
          style={{ backgroundColor: "rgba(240, 138, 93, 0.1)" }}
        >
          ✔ {t("route.walkCompleted")} {t("profile.completed")}
        </div>
      )}

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_430px]">
        <div className="glass-panel glow-border relative h-[46vh] overflow-hidden rounded-3xl shadow-[0_30px_80px_-40px_rgba(56,189,248,0.45)] lg:sticky lg:top-[calc(var(--navbar-height)+1.5rem)] lg:h-[calc(100vh-16rem)]">
          <MapView
            center={itineraryStops[0]?.coordinates ?? route.stops[0].coordinates}
            zoom={15}
            stops={mapStops}
            routeGeometry={osrmRoute?.coordinates ?? null}
            routeLoading={routing}
            activeStopId={activeStop}
            fitToStops
            onMarkerClick={handleSelectStop}
          />
          {routingError && (
            <div className="glass-strong pointer-events-none absolute inset-x-3 top-16 z-10 flex items-start gap-2 rounded-2xl border border-terracotta/30 px-4 py-3 text-sm font-medium text-terracotta shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)]">
              <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
              {t("route.routeError")}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 pb-10">
          <div className="glass-panel relative overflow-hidden rounded-3xl p-5">
            <div
              className="pointer-events-none absolute -end-16 -top-20 size-44 rounded-full bg-cyan/10 blur-3xl"
              aria-hidden
            />
            <div className="relative flex items-center gap-2 text-sm font-semibold text-foreground">
              <NavigationIcon className="size-4 text-cyan" />
              {t("route.walkingRoute")}
              <span className="ms-auto size-1.5 rounded-full bg-cyan shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
            </div>
            <div className="relative mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="glass-chip rounded-2xl px-2 py-3 ring-1 ring-white/5">
                <p className="heading text-2xl font-bold text-cyan glow-text">
                  {osrmRoute ? (osrmRoute.distanceM / 1000).toFixed(1) : "…"}
                </p>
                <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  {t("common.km")} · {t("route.totalWalk")}
                </p>
              </div>
              <div className="glass-chip rounded-2xl px-2 py-3 ring-1 ring-white/5">
                <p className="heading text-2xl font-bold text-foreground">
                  {osrmRoute ? Math.max(1, Math.round(osrmRoute.durationS / 60)) : "…"}
                </p>
                <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  {t("common.min")} · {t("route.walkTime")}
                </p>
              </div>
              <div className="glass-chip rounded-2xl px-2 py-3 ring-1 ring-white/5">
                <p className="heading text-2xl font-bold text-gold">
                  {steps.toLocaleString()}
                </p>
                <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  {t("portrait.steps")}
                </p>
              </div>
            </div>
            <p className="relative mt-3 text-xs text-muted-foreground">
              {itineraryStops[0]?.name} → {itineraryStops[itineraryStops.length - 1]?.name}
              {routing ? ` · ${t("route.recalculating")}` : ""}
            </p>
          </div>

          <AudioGuide
            stops={itineraryStops}
            activeStopId={activeStop}
            onSelectStop={handleSelectStop}
          />

          {osrmRoute && (
            <details className="glass-panel rounded-3xl">
              <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-foreground">
                <span className="flex items-center gap-2">
                  <StepsIcon className="size-4 text-cyan" />
                  {t("route.turnByTurn")}
                  <Badge
                    variant="outline"
                    className="glass-chip ms-auto rounded-full border-white/10 text-xs text-foreground"
                  >
                    {osrmRoute.legs.length} {t("route.stops")}
                  </Badge>
                </span>
              </summary>
              <div className="max-h-72 space-y-3 overflow-y-auto px-5 pb-5">
                {osrmRoute.legs.map((leg, legIndex) => (
                  <div key={legIndex}>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-cyan">
                      {legIndex + 1} → {itineraryStops[legIndex + 1]?.name} ·{" "}
                      {formatDistance(leg.distanceM, t)}
                    </p>
                    <ol className="space-y-1.5">
                      {leg.steps.map((step, stepIndex) => (
                        <li
                          key={stepIndex}
                          className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground"
                        >
                          <span>
                            <span className="me-1.5 inline-block size-1.5 rounded-full bg-cyan/70 align-middle shadow-[0_0_6px_rgba(56,189,248,0.7)]" />
                            {step.instruction}
                          </span>
                          {step.distanceM > 0 && (
                            <span className="shrink-0 text-xs text-foreground/70">
                              {formatDistance(step.distanceM, t)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </details>
          )}

          <div className="relative flex flex-col gap-4">
            {itineraryStops.map((stop, index) => {
              const legDistanceM =
                osrmRoute?.legs[index - 1]?.distanceM ?? null;
              const active = stop.id === activeStop;
              const isFirst = index === 0;
              const isLast = index === itineraryStops.length - 1;
              return (
                <motion.div
                  key={stop.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={`glass-panel relative flex w-full items-start gap-3 rounded-3xl p-4 text-start transition-all duration-300 ${
                    active
                      ? "glow-border -translate-y-0.5 ring-1 ring-cyan/25"
                      : "hover:border-cyan/20 hover:shadow-[0_24px_60px_-36px_rgba(56,189,248,0.55)]"
                  }`}
                >
                  <span
                    className={`z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-md transition-colors ${
                      active
                        ? "bg-gradient-to-br from-cyan to-sky-400 text-[#04121f] shadow-[0_0_20px_-6px_rgba(56,189,248,0.9)]"
                        : isFirst
                          ? "bg-gold text-[#2a1a06]"
                          : isLast
                            ? "bg-terracotta text-[#2a0f06]"
                            : "glass-chip text-cyan ring-1 ring-cyan/20"
                    }`}
                  >
                    <span aria-hidden>
                      {isFirst ? "▶" : isLast ? "🏁" : CATEGORY_ICONS[stop.category]}
                    </span>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <button
                        type="button"
                        onClick={() => handleSelectStop(index)}
                        className="font-semibold text-foreground transition-colors hover:text-cyan hover:underline"
                      >
                        {index + 1}. {stop.name}
                      </button>
                      <span className="font-arabic text-terracotta" dir="rtl">
                        {stop.nameAr}
                      </span>
                      <Badge
                        variant="outline"
                        className="glass-chip rounded-full border-white/10 text-xs text-foreground"
                      >
                        {t(`category.${stop.category}`)}
                      </Badge>
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">
                      {stop.description}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-cyan">
                      <MapPinIcon className="size-3" />
                      {isFirst
                        ? t("route.routeStart")
                        : isLast && index > 0
                          ? t("route.destination")
                          : legDistanceM !== null
                            ? `${formatDistance(legDistanceM, t)} ${t("route.fromPrevious")}`
                            : routing
                              ? t("route.recalculating")
                              : "—"}
                    </span>
                    <span className="mt-2 flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => moveStop(index, -1)}
                        disabled={index === 0}
                        aria-label={t("route.moveUp")}
                        className="glass-chip size-7 rounded-full text-muted-foreground hover:bg-cyan/10 hover:text-cyan"
                      >
                        <ChevronUpIcon className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => moveStop(index, 1)}
                        disabled={index === itineraryStops.length - 1}
                        aria-label={t("route.moveDown")}
                        className="glass-chip size-7 rounded-full text-muted-foreground hover:bg-cyan/10 hover:text-cyan"
                      >
                        <ChevronDownIcon className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeStop(stop.id)}
                        aria-label={t("route.removeStop")}
                        className="glass-chip size-7 rounded-full text-terracotta hover:border-terracotta/30 hover:bg-terracotta/10"
                      >
                        <XIcon className="size-4" />
                      </Button>
                    </span>
                  </span>

                  <span className="flex w-20 shrink-0 flex-col items-end gap-2">
                    <span className="relative block size-20 overflow-hidden rounded-xl shadow-md ring-1 ring-white/10">
                      <Image
                        src={getStopImageUrl(stop.id, stop.image)}
                        alt={stop.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={t("route.play")}
                      onClick={(event) => {
                        event.stopPropagation();
                        speakStop(index);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.stopPropagation();
                          speakStop(index);
                        }
                      }}
                      className="glass-chip flex size-8 items-center justify-center rounded-full text-cyan ring-1 ring-cyan/20 transition-all hover:scale-110 hover:bg-cyan hover:text-[#04121f]"
                    >
                      <PlayIcon className="size-4" />
                    </span>
                  </span>
                </motion.div>
              );
            })}

            {addableStops.length > 0 && (
              <div className="glass-panel flex items-center gap-2 rounded-2xl border border-dashed border-cyan/25 p-3">
                <Select
                  value={addStopId ?? ""}
                  onValueChange={(value) => setAddStopId(value || null)}
                >
                  <SelectTrigger
                    className="min-w-0 flex-1 rounded-full border-white/10 bg-white/5 text-foreground hover:border-cyan/30 hover:bg-cyan/10"
                    aria-label={t("route.addStop")}
                  >
                    <SelectValue placeholder={t("route.addStop")} />
                  </SelectTrigger>
                  <SelectContent className="glass-strong border-white/10 text-foreground ring-1 ring-cyan/15">
                    {addableStops.map((stop) => (
                      <SelectItem key={stop.id} value={stop.id}>
                        {CATEGORY_ICONS[stop.category]} {stop.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="lg"
                  onClick={addStop}
                  disabled={!addStopId}
                  className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-4 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] hover:brightness-110"
                >
                  <PlusIcon data-icon="inline-start" />
                  {t("route.addStop")}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <WalkPortrait
        open={portraitOpen}
        onOpenChange={setPortraitOpen}
        data={portraitData}
        onWalkAgain={() => setPortraitOpen(false)}
      />
    </div>
  );
}
