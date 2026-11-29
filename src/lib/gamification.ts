import type { CompletedWalk } from "@/lib/auth";
import { ROUTES } from "@/lib/data/routes";

export interface BadgeDef {
  id: string;
  nameKey: string;
  descKey: string;
  icon: string;
  goal: number;
}

export const BADGES: BadgeDef[] = [
  {
    id: "first-walk",
    nameKey: "badge.firstWalk",
    descKey: "badge.firstWalk.desc",
    icon: "👣",
    goal: 1,
  },
  {
    id: "medina-explorer",
    nameKey: "badge.medinaExplorer",
    descKey: "badge.medinaExplorer.desc",
    icon: "🕌",
    goal: 3,
  },
  {
    id: "five-cities",
    nameKey: "badge.fiveCities",
    descKey: "badge.fiveCities.desc",
    icon: "🌍",
    goal: 5,
  },
  {
    id: "night-walker",
    nameKey: "badge.nightWalker",
    descKey: "badge.nightWalker.desc",
    icon: "🌙",
    goal: 1,
  },
];

export interface BadgeProgress {
  badge: BadgeDef;
  progress: number;
  earned: boolean;
  earnedAt?: string;
}

export function computeBadgeProgress(
  walks: CompletedWalk[],
): BadgeProgress[] {
  const completed = new Set(walks.map((w) => w.routeId));
  const cities = new Set(walks.map((w) => w.cityId));
  const nightWalk = walks.some((w) => {
    const hour = new Date(w.completedAt).getHours();
    return hour >= 20 || hour < 5;
  });

  const stats: Record<string, { progress: number; earnedAt?: string }> = {
    "first-walk": {
      progress: Math.min(walks.length, 1),
      earnedAt: walks[walks.length - 1]?.completedAt,
    },
    "medina-explorer": {
      progress: Math.min(completed.size, 3),
      earnedAt: completed.size >= 3
        ? walks[Math.min(2, walks.length - 1)]?.completedAt
        : undefined,
    },
    "five-cities": {
      progress: Math.min(cities.size, 5),
      earnedAt: cities.size >= 5
        ? walks[Math.min(4, walks.length - 1)]?.completedAt
        : undefined,
    },
    "night-walker": {
      progress: nightWalk ? 1 : 0,
    },
  };

  return BADGES.map((badge) => {
    const stat = stats[badge.id];
    const earned = stat.progress >= badge.goal;
    return {
      badge,
      progress: stat.progress,
      earned,
      earnedAt: earned ? stat.earnedAt : undefined,
    };
  });
}

export function nextBadge(
  walks: CompletedWalk[],
): BadgeProgress | null {
  const all = computeBadgeProgress(walks);
  return all.find((b) => !b.earned) ?? null;
}

export function findRoute(routeId: string) {
  return ROUTES.find((r) => r.id === routeId);
}
