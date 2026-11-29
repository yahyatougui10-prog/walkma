"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  CornerDownLeftIcon,
  MapPinIcon,
  RouteIcon,
  SearchIcon,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage, type Language } from "@/lib/i18n";
import {
  CITIES,
  ROUTES,
  getCity,
  getRoutesByCity,
} from "@/lib/data/routes";

type ResultKind = "city" | "route" | "stop";

interface SearchResult {
  key: string;
  kind: ResultKind;
  label: string;
  detail: string;
  href: string;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();
}

function cityName(
  city: (typeof CITIES)[number],
  language: Language,
): string {
  if (language === "ar") return city.nameAr;
  if (language === "fr") return city.nameFr;
  return city.name;
}

/**
 * Command-palette style search over cities, routes and individual stops.
 * The trigger is responsive: a compact icon on phones, a labelled field on
 * larger screens. Cmd/Ctrl+K works anywhere in the app.
 */
export function SearchDialog({ enableHotkey = true }: { enableHotkey?: boolean }) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    if (!enableHotkey) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableHotkey]);

  const results = React.useMemo<SearchResult[]>(() => {
    const term = normalize(query);
    const matches = (value: string) =>
      term.length === 0 || normalize(value).includes(term);

    const cities: SearchResult[] = CITIES.filter((city) =>
      matches(
        [city.name, city.nameFr, city.nameAr, city.tagline].join(" "),
      ),
    )
      .slice(0, term ? 4 : 3)
      .map((city) => ({
        key: `city-${city.id}`,
        kind: "city",
        label: cityName(city, language),
        detail: `${getRoutesByCity(city.id).length} ${t("cities.routes")}`,
        href: `/cities/${city.id}`,
      }));

    const routes: SearchResult[] = ROUTES.filter((route) => {
      const city = getCity(route.cityId);
      return matches(
        [
          route.title,
          route.description,
          route.category,
          city?.name ?? "",
          city?.nameFr ?? "",
          city?.nameAr ?? "",
        ].join(" "),
      );
    })
      .slice(0, term ? 5 : 2)
      .map((route) => ({
        key: `route-${route.id}`,
        kind: "route",
        label: route.title,
        detail: `${getCity(route.cityId)?.name ?? ""} · ${route.durationMin} ${t("common.min")}`,
        href: `/routes/${route.id}`,
      }));

    const stops: SearchResult[] = ROUTES.flatMap((route) =>
      route.stops.map((stop, index) => ({ route, stop, index })),
    )
      .filter(({ route, stop }) =>
        matches(
          [
            stop.name,
            stop.nameAr,
            stop.category,
            stop.description,
            route.title,
          ].join(" "),
        ),
      )
      .slice(0, term ? 5 : 2)
      .map(({ route, stop, index }) => ({
        key: `stop-${route.id}-${stop.id}`,
        kind: "stop",
        label: language === "ar" ? stop.nameAr : stop.name,
        detail: `${route.title} · ${t("route.stop")} ${index + 1}`,
        href: `/routes/${route.id}?stop=${index}`,
      }));

    return [...cities, ...routes, ...stops].slice(0, 12);
  }, [query, language, t]);

  const close = React.useCallback((next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  }, []);

  const select = (result: SearchResult) => {
    close(false);
    router.push(result.href);
  };

  const kindLabel = (kind: ResultKind) => {
    if (kind === "city") return t("cities.title");
    if (kind === "route") return t("explore.title");
    return t("route.stops");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("nav.search")}
        aria-keyshortcuts="Meta+K Control+K"
        className="nav-icon inline-flex size-9 rounded-full border-transparent bg-transparent text-[color:var(--text-secondary)] hover:bg-white/5 hover:text-white"
      >
        <SearchIcon />
        <span className="sr-only">{t("nav.search")}</span>
      </button>

      <Dialog open={open} onOpenChange={close}>
        <DialogContent
          showCloseButton={false}
          className="glass-strong top-[12%] max-w-2xl translate-y-0 gap-0 overflow-y-auto rounded-3xl border-white/15 p-0 text-foreground"
        >
          <DialogHeader className="border-b border-white/10 px-5 py-4 pe-12">
            <DialogTitle className="heading text-xl font-semibold text-foreground glow-text">
              {t("nav.searchTitle")}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {t("nav.searchHint")}
            </DialogDescription>
          </DialogHeader>

          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.close")}
              className="absolute end-3 top-3 z-10 rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground"
            >
              <span aria-hidden className="text-lg leading-none">
                ×
              </span>
            </Button>
          </DialogClose>

          <div className="flex items-center gap-2 border-b border-white/10 px-4">
            <SearchIcon className="size-4 shrink-0 text-cyan" aria-hidden />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActive((current) =>
                    Math.min(current + 1, Math.max(results.length - 1, 0)),
                  );
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActive((current) => Math.max(current - 1, 0));
                } else if (event.key === "Enter") {
                  const result = results[active];
                  if (result) {
                    event.preventDefault();
                    select(result);
                  }
                }
              }}
              placeholder={t("nav.searchHint")}
              aria-label={t("nav.searchHint")}
              className="h-14 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-0"
            />
          </div>

          <div className="max-h-[55vh] overflow-y-auto p-2" aria-live="polite">
            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                <SearchIcon className="size-7 text-muted-foreground/50" aria-hidden />
                <p className="text-sm font-medium text-foreground">
                  {t("nav.noResults")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("nav.searchHint")}
                </p>
              </div>
            ) : (
              results.map((result, index) => {
                const Icon =
                  result.kind === "city"
                    ? MapPinIcon
                    : result.kind === "route"
                      ? RouteIcon
                      : ArrowUpRightIcon;
                return (
                  <button
                    key={result.key}
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => select(result)}
                    aria-current={index === active ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors ${
                      index === active
                        ? "bg-cyan/10 glow-border"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 ${
                        result.kind === "city"
                          ? "bg-terracotta/15 text-terracotta"
                          : result.kind === "route"
                            ? "bg-cyan/15 text-cyan"
                            : "bg-gold/15 text-gold"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {result.label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {result.detail}
                      </span>
                    </span>
                    <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-muted-foreground sm:inline">
                      {kindLabel(result.kind)}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="hidden items-center gap-4 border-t border-white/10 px-5 py-2.5 text-[0.7rem] text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5">
                ↑ ↓
              </kbd>
              {t("nav.searchHint")}
            </span>
            <span className="ms-auto flex items-center gap-1.5">
              <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5">
                <CornerDownLeftIcon className="size-3" aria-hidden />
              </kbd>
              ↵
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
