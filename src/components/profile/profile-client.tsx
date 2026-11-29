"use client";

import Link from "next/link";
import Image from "next/image";
import * as React from "react";
import { motion } from "framer-motion";
import {
  UserIcon,
  LockIcon,
  AwardIcon,
  ClockIcon,
  FootprintsIcon,
  MapPinIcon,
  LogInIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/lib/i18n";
import { useAuth, type CompletedWalk } from "@/lib/auth";
import {
  computeBadgeProgress,
  nextBadge,
  findRoute,
} from "@/lib/gamification";
import { getCity, type CityId } from "@/lib/data/routes";
import { getStopImageUrl } from "@/lib/gallery";

export function ProfileClient() {
  const { t } = useLanguage();
  const { user, ready, completedWalks } = useAuth();

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-muted-foreground">
          Loading…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-1 flex-col items-center gap-4 px-4 py-12">
        <div className="glass-panel flex max-w-2xl flex-wrap items-center justify-center gap-4 rounded-2xl px-6 py-5 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan to-blue-600 text-white shadow-lg shadow-cyan/30">
            <UserIcon className="size-6" />
          </span>
          <div>
            <p className="font-semibold text-foreground">{t("auth.subtitle")}</p>
            <p className="text-xs text-muted-foreground">
              {t("auth.mockNotice")}
            </p>
          </div>
          <Button
            size="lg"
            className="h-10 rounded-full bg-gradient-to-r from-cyan to-blue-600 px-5 text-white shadow-lg shadow-cyan/25 hover:opacity-90"
            asChild
          >
            <Link href="/auth">
              <LogInIcon data-icon="inline-start" className="size-4" />
              {t("nav.signIn")}
            </Link>
          </Button>
        </div>
        <ProfileContent completedWalks={completedWalks} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative border-b border-white/10">
        <div className="pattern-zellij pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto flex w-full max-w-5xl items-center gap-4 px-4 py-8 sm:px-6">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan/25 to-terracotta/25 text-cyan glow-border">
            <UserIcon className="size-8" />
          </span>
          <div className="min-w-0">
            <h1 className="heading text-3xl font-bold text-foreground glow-text">
              {user.name}
            </h1>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("profile.memberSince")}{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="ms-auto hidden text-end sm:block">
            <p className="heading text-4xl font-bold text-cyan glow-text">
              {completedWalks.length}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("profile.completed")}
            </p>
          </div>
        </div>
      </div>
      <ProfileContent completedWalks={completedWalks} />
    </div>
  );
}

function ProfileContent({ completedWalks }: { completedWalks: CompletedWalk[] }) {
  const { t } = useLanguage();
  const badgeProgress = React.useMemo(
    () => computeBadgeProgress(completedWalks),
    [completedWalks],
  );
  const upcoming = React.useMemo(() => nextBadge(completedWalks), [completedWalks]);
  const earnedCount = badgeProgress.filter((b) => b.earned).length;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      {upcoming && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel mb-8 rounded-2xl p-6"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-terracotta to-terracotta-dark text-white shadow-lg shadow-terracotta/25">
                <AwardIcon className="size-5" />
              </span>
              <span className="font-semibold text-foreground">
                {t("profile.nextBadge")}: {t(upcoming.badge.nameKey)}
              </span>
            </div>
            <span className="glass-chip rounded-full px-3 py-1 text-sm font-medium text-foreground">
              {upcoming.progress} / {upcoming.badge.goal}
            </span>
          </div>
          <Progress
            value={(upcoming.progress / upcoming.badge.goal) * 100}
            className="h-2.5 bg-white/10"
          />
          <p className="mt-2.5 text-xs text-muted-foreground">
            {t(upcoming.badge.descKey)}
          </p>
        </motion.div>
      )}

      <h2 className="heading mb-4 text-2xl font-bold text-foreground">
        {t("profile.badges")} ({earnedCount}/{badgeProgress.length})
      </h2>
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {badgeProgress.map((badge, i) => (
          <motion.div
            key={badge.badge.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`relative overflow-hidden rounded-2xl p-5 text-center transition-transform hover:-translate-y-1 ${
              badge.earned
                ? "glass-panel border-gold/40 glow-border"
                : "glass-panel opacity-80"
            }`}
          >
            {badge.earned && (
              <span className="absolute -top-8 -end-8 size-20 rounded-full bg-gold/25 blur-xl" />
            )}
            <span
              className={`relative mx-auto mb-3 flex size-16 items-center justify-center rounded-full text-3xl ${
                badge.earned
                  ? "bg-gradient-to-br from-gold/25 to-terracotta/15 ring-2 ring-gold/50"
                  : "bg-white/5 text-muted-foreground grayscale"
              }`}
              aria-hidden
            >
              {badge.earned ? badge.badge.icon : <LockIcon className="size-5" />}
            </span>
            <h3 className="font-semibold text-foreground">
              {t(badge.badge.nameKey)}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(badge.badge.descKey)}
            </p>
            {badge.earned ? (
              <Badge className="mt-3 border-gold/40 bg-gold/15 text-gold">
                ✔
              </Badge>
            ) : (
              <span className="mt-3 block text-xs text-muted-foreground">
                {badge.progress} / {badge.badge.goal}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      <h2 className="heading mb-4 text-2xl font-bold text-foreground">
        {t("profile.completed")}
      </h2>
      {completedWalks.length === 0 ? (
        <div className="glass-panel rounded-2xl border-dashed border-cyan/25 p-10 text-center text-muted-foreground">
          {t("profile.noWalks")}
          <div className="mt-4">
            <Button
              variant="outline"
              asChild
              className="rounded-full border-cyan/30 bg-white/5 text-foreground hover:bg-white/10 hover:text-foreground"
            >
              <Link href="/explore">{t("hero.cta")}</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 pb-10">
          {completedWalks.map((walk, i) => {
            const route = findRoute(walk.routeId);
            if (!route) return null;
            const city = getCity(route.cityId as CityId);
            return (
              <motion.div
                key={walk.routeId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/routes/${route.id}`}
                  className="glass-panel group flex items-center gap-4 rounded-2xl p-3 transition-all hover:-translate-y-0.5 hover:border-cyan/40"
                >
                  <span className="relative block size-20 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/15">
                    <Image
                      src={getStopImageUrl(route.stops[0].id, route.image)}
                      alt={route.title}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform group-hover:scale-110"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">
                      {route.title}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPinIcon className="size-3.5 text-cyan" />
                        {city?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <ClockIcon className="size-3.5" />
                        {new Date(walk.completedAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <FootprintsIcon className="size-3.5" />
                        {walk.steps.toLocaleString()} {t("portrait.steps")}
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
