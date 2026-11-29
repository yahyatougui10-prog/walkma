"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  HeadphonesIcon,
  RouteIcon,
  GemIcon,
  ArrowRightIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  AnimatedCount,
  GlassSection,
  Reveal,
  SectionIntro,
  Star8,
} from "@/components/ornaments";
import { getCityCover } from "@/lib/gallery";
import { useLanguage } from "@/lib/i18n";
import {
  CITIES,
  getRoutesByCity,
  type CityId,
} from "@/lib/data/routes";

const FEATURES = [
  { key: "audio", Icon: HeadphonesIcon, number: "01" },
  { key: "routes", Icon: RouteIcon, number: "02" },
  { key: "gems", Icon: GemIcon, number: "03" },
] as const;

export function FeatureCards() {
  const { t } = useLanguage();

  return (
    <GlassSection>
      <SectionIntro
        eyebrow="WalkMa"
        title={t("features.title")}
        subtitle={t("features.subtitle")}
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ key, Icon, number }, i) => (
          <Reveal key={key} delay={i * 0.1}>
            <motion.article
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="group glass-panel relative h-full overflow-hidden rounded-3xl p-7 ring-1 ring-cyan/20 transition-all duration-300 hover:shadow-[0_0_45px_-18px_rgba(56,189,248,0.8)] hover:ring-cyan/50"
            >
              <div
                className="pointer-events-none absolute -end-12 -top-12 size-40 rounded-full bg-cyan/15 opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden
              />
              <div
                className="pattern-zellij pointer-events-none absolute inset-0 opacity-[0.05]"
                aria-hidden
              />

              <div className="relative flex items-start justify-between gap-4">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan to-blue-700 text-white shadow-lg shadow-cyan/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <Icon className="size-7" />
                </span>
                <span className="heading text-3xl font-bold leading-none text-white/20">
                  {number}
                </span>
              </div>

              <h3 className="heading mt-6 text-2xl font-semibold text-white text-shadow-sm">
                {t(`features.${key}.title`)}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {t(`features.${key}.desc`)}
              </p>

              <div className="mt-6 h-px w-full bg-gradient-to-r from-cyan/60 via-white/10 to-transparent" />
              <div className="mt-4 flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-cyan">
                <Star8 className="size-3" />
                WalkMa
                <span className="h-px flex-1 bg-gradient-to-r from-cyan/40 to-transparent transition-all duration-500 group-hover:from-terracotta/60" />
              </div>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </GlassSection>
  );
}

export function CityPicker() {
  const { t } = useLanguage();

  return (
    <GlassSection id="cities" className="scroll-mt-20">
      <SectionIntro
        title={t("cities.title")}
        subtitle={t("cities.subtitle")}
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {CITIES.map((city, i) => {
          const routes = getRoutesByCity(city.id as CityId);
          const routeCount = routes.length;
          const stopCount = routes.reduce(
            (count, route) => count + route.stops.length,
            0,
          );
          const cover = getCityCover(city.id);

          return (
            <Reveal key={city.id} delay={i * 0.07}>
              <Link
                href={`/cities/${city.id}`}
                className="block rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-[#030812]"
              >
                <motion.article
                  whileHover={{ y: -8 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className="group arch-top relative h-72 overflow-hidden rounded-b-[1.75rem] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/10 transition-shadow duration-500 hover:shadow-[0_0_50px_-18px_rgba(56,189,248,0.7)] hover:ring-cyan/40"
                >
                  {cover ? (
                    <Image
                      src={cover.thumbnail_url}
                      alt={`${city.name} — ${cover.title}`}
                      fill
                      priority={i < 3}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                    />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(150deg, ${city.color}, #071426)`,
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#01060f] via-[#020a16]/70 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 via-transparent to-terracotta/10 opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
                  <div
                    className="pattern-zellij pointer-events-none absolute inset-0 opacity-[0.08]"
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-full"
                    aria-hidden
                  />

                  <div className="glass-strong absolute inset-x-3 bottom-3 rounded-2xl p-4 transition-colors duration-300 group-hover:border-cyan/30">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="heading truncate text-xl font-bold text-white text-shadow-sm">
                          {city.name}
                        </h3>
                        <p className="font-arabic text-sm text-gold/90" dir="rtl">
                          {city.nameAr}
                        </p>
                      </div>
                      {city.hasRoutes && (
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-cyan ring-1 ring-cyan/30 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-cyan group-hover:text-[#04121f] rtl:group-hover:-translate-x-1">
                          <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
                        </span>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {city.tagline}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {city.hasRoutes ? (
                        <>
                          <Badge className="glass-chip h-auto gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-medium text-cyan">
                            <AnimatedCount value={routeCount} /> {t("cities.routes")}
                          </Badge>
                          {stopCount > 0 && (
                            <Badge className="glass-chip h-auto gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-medium text-foreground">
                              <AnimatedCount value={stopCount} /> {t("route.stops")}
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge className="glass-chip h-auto rounded-full px-2.5 py-1 text-[0.7rem] font-medium text-white">
                          {t("cities.comingSoon")}
                        </Badge>
                      )}
                    </div>
                  </div>
                </motion.article>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </GlassSection>
  );
}
