"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ClockIcon, MapPinIcon, FootprintsIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n";
import { CATEGORY_ICONS, type WalkRoute } from "@/lib/data/routes";
import { getStopImageUrl } from "@/lib/gallery";

export function RouteCard({
  route,
  index = 0,
}: {
  route: WalkRoute;
  index?: number;
}) {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.3) }}
    >
      <Link
        href={`/routes/${route.id}`}
        className="group glass-panel relative block overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1 hover:border-cyan/30 hover:shadow-[0_28px_70px_-32px_rgba(56,189,248,0.65)]"
      >
        <div className="arch-top relative h-40 w-full overflow-hidden">
          <Image
            src={getStopImageUrl(route.stops[0].id, route.image)}
            alt={route.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030812]/95 via-[#071426]/45 to-transparent" />
          <div className="pattern-zellij pointer-events-none absolute inset-0 opacity-10" aria-hidden />
          <Badge
            variant="outline"
            className="glass-chip absolute top-2.5 end-2.5 gap-1 border-white/10 text-foreground"
          >
            <span aria-hidden className="text-cyan">
              {CATEGORY_ICONS[route.category]}
            </span>
            {t(`category.${route.category}`)}
          </Badge>
          <div className="glass-chip absolute bottom-2.5 start-2.5 flex items-center gap-1.5 rounded-full px-2.5 py-1 ring-1 ring-gold/20">
            <StarIcon className="size-3.5 fill-gold text-gold" />
            <span className="text-xs font-semibold text-foreground">
              {route.rating.toFixed(1)}
            </span>
            <span className="text-[0.65rem] text-muted-foreground">
              ({route.reviews})
            </span>
          </div>
          <h3 className="heading absolute bottom-2.5 end-3 max-w-[60%] text-end text-lg font-bold text-foreground text-shadow-sm">
            {route.title}
          </h3>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="glass-chip flex items-center gap-1.5 rounded-full px-2.5 py-1 text-foreground">
              <ClockIcon className="size-3.5 text-terracotta" />
              {route.durationMin} {t("common.min")}
            </span>
            <span className="glass-chip flex items-center gap-1.5 rounded-full px-2.5 py-1 text-foreground">
              <MapPinIcon className="size-3.5 text-cyan" />
              {route.distanceKm} {t("common.km")}
            </span>
            <span className="glass-chip flex items-center gap-1.5 rounded-full px-2.5 py-1 text-foreground">
              <FootprintsIcon className="size-3.5 text-gold" />
              {route.difficulty === "easy"
                ? t("difficulty.easy")
                : route.difficulty === "moderate"
                  ? t("difficulty.moderate")
                  : t("difficulty.challenging")}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {route.stops.length} {t("route.stops")}
            </span>
            <Button
              size="lg"
              className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] transition-all hover:brightness-110 hover:shadow-[0_0_32px_-4px_rgba(56,189,248,0.85)]"
            >
              {t("route.startWalk")}
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
