"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRightIcon, FootprintsIcon, MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { CITIES, ROUTES } from "@/lib/data/routes";

const totalStops = ROUTES.reduce((count, route) => count + route.stops.length, 0);

const stats = [
  { value: `${CITIES.length}`, label: "Medinas" },
  { value: `${ROUTES.length}`, label: "Routes" },
  { value: `${totalStops}`, label: "Stops" },
  { value: "3", label: "Languages" },
];

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="hero-section relative flex flex-col items-center justify-center overflow-hidden text-white">
      <div className="hero-content mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-4 py-14 text-center sm:gap-6 sm:px-6 sm:py-16">
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="flex size-10 items-center justify-center rounded-full border border-white/12 bg-white/5 text-cyan"
        >
          <FootprintsIcon className="size-4" />
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="heading text-shadow-sm text-4xl font-semibold leading-[1.08] text-white sm:text-5xl md:text-6xl"
        >
          {t("hero.tagline")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="font-arabic text-xl text-gold text-shadow-sm sm:text-2xl"
          dir="rtl"
        >
          اكتشف المغرب خطوة بخطوة
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22 }}
          className="max-w-xl text-base text-muted-foreground text-shadow-sm sm:text-lg"
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
          className="mt-1"
        >
          <Button
            size="lg"
            className="group h-12 rounded-full border border-white/15 bg-gradient-to-r from-cyan to-blue-600 px-8 text-sm font-semibold text-white shadow-[0_10px_30px_-14px_rgba(56,189,248,0.7)] transition-transform hover:scale-[1.02]"
            asChild
          >
            <Link href="/explore">
              <MapPinIcon data-icon="inline-start" />
              {t("hero.cta")}
              <ArrowRightIcon
                data-icon="inline-end"
                className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:-scale-x-100"
              />
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="hero-stats"
          role="list"
        >
          {stats.map((stat) => (
            <div key={stat.label} role="listitem" className="hero-stat">
              <p className="heading hero-stat-value font-semibold text-white">
                {stat.value}
              </p>
              <p className="hero-stat-label">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
