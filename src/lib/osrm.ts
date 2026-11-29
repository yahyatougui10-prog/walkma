import type { LngLat } from "@/lib/data/routes";

const OSRM_BASE = "https://routing.openstreetmap.de/routed-foot";

export interface OsrmTurnStep {
  instruction: string;
  name: string;
  distanceM: number;
  type: string;
  modifier?: string;
}

export interface OsrmLeg {
  distanceM: number;
  durationS: number;
  steps: OsrmTurnStep[];
}

export interface OsrmRoute {
  coordinates: LngLat[];
  distanceM: number;
  durationS: number;
  legs: OsrmLeg[];
}

export class RoutingError extends Error {
  constructor(message = "No walking route could be found for these stops.") {
    super(message);
    this.name = "RoutingError";
  }
}

const cache = new Map<string, OsrmRoute>();

const cacheKey = (coordinates: LngLat[]) =>
  coordinates.map(([lon, lat]) => `${lon.toFixed(6)},${lat.toFixed(6)}`).join(";");

const DIRECTION = {
  left: "left",
  right: "right",
  "slight left": "slightly left",
  "slight right": "slightly right",
  "sharp left": "sharp left",
  "sharp right": "sharp right",
  straight: "straight ahead",
} as const;

function stepInstruction(step: {
  maneuver: { type: string; modifier?: string };
  name?: string;
}): string {
  const road = step.name?.trim() ? ` onto ${step.name.trim()}` : "";
  const modifier = step.maneuver.modifier as keyof typeof DIRECTION | undefined;
  const direction = modifier ? DIRECTION[modifier] ?? modifier : "";

  switch (step.maneuver.type) {
    case "depart":
      return "Head out" + (step.name?.trim() ? ` along ${step.name.trim()}` : "");
    case "arrive":
      return `Arrive at your destination${direction ? ` (${direction})` : ""}`;
    case "roundabout":
    case "rotary":
      return "Enter the roundabout" + road;
    case "roundabout turn":
    case "rotary turn":
      return `Take the roundabout exit ${direction}` + road;
    case "merge":
      return `Merge ${direction}` + road;
    case "fork":
      return `Keep ${direction} at the fork${road}`;
    case "on ramp":
      return `Take the ramp ${direction}${road}`;
    case "off ramp":
      return `Take the exit ${direction}${road}`;
    case "end of road":
      return `Turn ${direction} at the end of the road${road}`;
    case "new name":
      return `Continue ${direction}${road}`.replace(" onto", " on");
    case "continue":
      return `Continue ${direction}${road}`.replace(" onto", " on");
    case "turn":
      return `Turn ${direction}${road}`;
    default:
      return `Proceed ${direction}${road}`;
  }
}

interface OsrmResponse {
  code: string;
  message?: string;
  routes?: Array<{
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: Array<{
      distance: number;
      duration: number;
      steps: Array<{
        maneuver: { type: string; modifier?: string };
        name?: string;
        distance: number;
      }>;
    }>;
  }>;
}

export async function fetchWalkingRoute(
  coordinates: LngLat[],
): Promise<OsrmRoute> {
  if (coordinates.length < 2) {
    throw new RoutingError("A route needs at least two stops.");
  }

  const key = cacheKey(coordinates);
  const cached = cache.get(key);
  if (cached) return cached;

  const coordString = coordinates
    .map(([lon, lat]) => `${lon.toFixed(6)},${lat.toFixed(6)}`)
    .join(";");

  let response: Response;
  try {
    response = await fetch(
      `${OSRM_BASE}/route/v1/foot/${coordString}?overview=full&geometries=geojson&steps=true`,
      { headers: { Accept: "application/json" } },
    );
  } catch {
    throw new RoutingError("The routing service could not be reached.");
  }

  if (!response.ok) {
    throw new RoutingError(
      `The routing service responded with ${response.status}.`,
    );
  }

  const data = (await response.json()) as OsrmResponse;
  const route = data.routes?.[0];

  if (data.code !== "Ok" || !route) {
    throw new RoutingError(
      data.code === "NoRoute"
        ? "No walking path connects these stops — try removing or reordering one."
        : "No walking route could be found for these stops.",
    );
  }

  const result: OsrmRoute = {
    coordinates: route.geometry.coordinates,
    distanceM: Math.round(route.distance),
    durationS: Math.round(route.duration),
    legs: route.legs.map((leg) => ({
      distanceM: Math.round(leg.distance),
      durationS: Math.round(leg.duration),
      steps: leg.steps
        .filter((step) => step.maneuver.type !== "arrive" || step.distance > 0)
        .map((step) => ({
          instruction: stepInstruction(step),
          name: step.name?.trim() ?? "",
          distanceM: Math.round(step.distance),
          type: step.maneuver.type,
          modifier: step.maneuver.modifier,
        })),
    })),
  };

  cache.set(key, result);
  return result;
}
