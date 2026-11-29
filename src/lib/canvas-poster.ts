import type { LngLat } from "@/lib/data/routes";

export interface PosterCity {
  name: string;
  color: string;
}

export interface WalkPortraitData {
  routeName: string;
  city: PosterCity;
  steps: number;
  durationMin: number;
  stopsVisited: number;
  totalStops: number;
  coordinates: LngLat[];
  labels: {
    steps: string;
    duration: string;
    stops: string;
    download: string;
    tagline: string;
  };
}

export interface ShareCardData {
  routeName: string;
  city: PosterCity;
  durationMin: number;
  distanceKm: number;
  rating: number;
  stops: number;
  coordinates: LngLat[];
  tagline: string;
}

const TERRACOTTA = "#C0724A";
const SAND = "#F5E6D3";
const DEEP_BLUE = "#1B3A5C";

async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load('700 96px "Playfair Display"'),
      document.fonts.load('400 32px "Playfair Display"'),
      document.fonts.load("600 30px Inter"),
    ]);
  } catch {
    // fall back to system fonts
  }
}

function headingFont(size: number, weight = "700") {
  return `${weight} ${size}px "Playfair Display", Georgia, serif`;
}

function bodyFont(size: number, weight = "600") {
  return `${weight} ${size}px "Inter", system-ui, sans-serif`;
}

function project(
  coordinates: LngLat[],
  x: number,
  y: number,
  w: number,
  h: number,
): [number, number][] {
  if (coordinates.length === 0) return [];
  const lngs = coordinates.map((c) => c[0]);
  const lats = coordinates.map((c) => c[1]);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const spanLng = Math.max(maxLng - minLng, 1e-6);
  const spanLat = Math.max(maxLat - minLat, 1e-6);

  const pad = 18;
  const availW = w - pad * 2;
  const availH = h - pad * 2;
  const scale = Math.min(availW / spanLng, availH / spanLat);

  return coordinates.map(([lng, lat]) => [
    x + pad + (lng - minLng) * scale + (availW - spanLng * scale) / 2,
    y + pad + (maxLat - lat) * scale + (availH - spanLat * scale) / 2,
  ]);
}

function drawMiniMap(
  ctx: CanvasRenderingContext2D,
  coordinates: LngLat[],
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  const r = 18;
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = SAND;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = "rgba(27, 58, 92, 0.12)";
  ctx.lineWidth = 1;
  for (let gx = x; gx < x + w; gx += 26) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y; gy < y + h; gy += 26) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  const points = project(coordinates, x, y, w, h);

  ctx.beginPath();
  points.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = SAND;
  ctx.lineWidth = 9;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = TERRACOTTA;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  points.forEach(([px, py], i) => {
    ctx.beginPath();
    ctx.arc(px, py, i === 0 ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? TERRACOTTA : DEEP_BLUE;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  ctx.restore();

  ctx.strokeStyle = "rgba(27, 58, 92, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.stroke();
}

function drawStarScallops(
  ctx: CanvasRenderingContext2D,
  w: number,
  y: number,
  count: number,
) {
  ctx.fillStyle = SAND;
  for (let i = 0; i < count; i++) {
    const cx = ((i + 0.5) * w) / count;
    ctx.beginPath();
    ctx.arc(cx, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  ctx.strokeStyle = SAND;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * size, cy + Math.sin(angle) * size);
    ctx.lineTo(cx + Math.cos(angle) * (size + 8), cy + Math.sin(angle) * (size + 8));
    ctx.stroke();
  }
}

export async function drawWalkPortrait(
  canvas: HTMLCanvasElement,
  data: WalkPortraitData,
) {
  const W = 900;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await ensureFonts();

  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, data.city.color);
  gradient.addColorStop(0.62, DEEP_BLUE);
  gradient.addColorStop(1, "#122741");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(245, 230, 211, 0.07)";
  for (let y = 60; y < H; y += 60) {
    for (let x = 30; x < W; x += 60) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = SAND;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.textAlign = "center";
  ctx.fillStyle = SAND;
  ctx.font = bodyFont(26, "700");
  ctx.letterSpacing = "14px";
  ctx.fillText("W A L K M A", W / 2, 120);
  ctx.letterSpacing = "0px";

  drawOrnament(ctx, W / 2, 195, 26);

  ctx.font = headingFont(96);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(data.city.name.toUpperCase(), W / 2, 330);

  ctx.font = bodyFont(24, "400");
  ctx.fillStyle = SAND;
  ctx.fillText(data.labels.tagline.toUpperCase(), W / 2, 380);
  ctx.letterSpacing = "0px";

  drawStarScallops(ctx, W, 430, 18);

  drawMiniMap(ctx, data.coordinates, 130, 470, W - 260, 420);

  ctx.textAlign = "start";
  const rx = 130;
  const rw = W - 260;

  ctx.font = bodyFont(24, "700");
  ctx.fillStyle = TERRACOTTA;
  ctx.fillText("THE WALK", rx, 960);

  ctx.font = headingFont(46);
  ctx.fillStyle = "#ffffff";
  const title = data.routeName;
  if (ctx.measureText(title).width > rw) {
    ctx.font = headingFont(36);
  }
  ctx.fillText(title, rx, 1015);

  ctx.strokeStyle = "rgba(245, 230, 211, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rx, 1050);
  ctx.lineTo(rx + rw, 1050);
  ctx.stroke();

  const stats: [string, string][] = [
    [data.labels.steps, data.steps.toLocaleString()],
    [data.labels.duration, `${data.durationMin} min`],
    [data.labels.stops, `${data.stopsVisited} / ${data.totalStops}`],
  ];
  const colW = rw / 3;
  stats.forEach(([label, value], i) => {
    const cx = rx + colW * i + colW / 2;
    ctx.textAlign = "center";
    ctx.font = bodyFont(20, "400");
    ctx.fillStyle = "rgba(245, 230, 211, 0.75)";
    ctx.fillText(label.toUpperCase(), cx, 1105);
    ctx.font = headingFont(52);
    ctx.fillStyle = SAND;
    ctx.fillText(value, cx, 1170);
  });

  drawOrnament(ctx, W / 2, 1250, 22);

  ctx.textAlign = "center";
  ctx.font = bodyFont(18, "400");
  ctx.fillStyle = "rgba(245, 230, 211, 0.8)";
  ctx.letterSpacing = "6px";
  ctx.fillText("DISCOVER MOROCCO, ONE STEP AT A TIME", W / 2, 1290);
  ctx.letterSpacing = "0px";
}

export async function drawShareCard(
  canvas: HTMLCanvasElement,
  data: ShareCardData,
) {
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await ensureFonts();

  ctx.fillStyle = DEEP_BLUE;
  ctx.fillRect(0, 0, W, H);

  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, data.city.color);
  gradient.addColorStop(0.45, DEEP_BLUE);
  gradient.addColorStop(1, "#122741");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(245, 230, 211, 0.06)";
  for (let y = 40; y < H; y += 48) {
    for (let x = 24; x < W; x += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawMiniMap(ctx, data.coordinates, 640, 130, 440, 380);

  ctx.strokeStyle = SAND;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.textAlign = "start";
  ctx.fillStyle = SAND;
  ctx.font = bodyFont(20, "700");
  ctx.letterSpacing = "10px";
  ctx.fillText("W A L K M A", 90, 110);
  ctx.letterSpacing = "0px";

  ctx.font = bodyFont(22, "400");
  ctx.fillStyle = TERRACOTTA;
  ctx.fillText(data.city.name.toUpperCase(), 90, 170);

  ctx.font = headingFont(72);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(data.routeName, 90, 250);

  ctx.font = bodyFont(26, "400");
  ctx.fillStyle = SAND;
  ctx.fillText(data.tagline, 90, 310);

  ctx.font = bodyFont(26, "600");
  ctx.fillStyle = SAND;
  ctx.fillText(
    `${data.durationMin} min · ${data.distanceKm} km · ${data.stops} stops · ★ ${data.rating.toFixed(1)}`,
    90,
    540,
  );

  drawOrnament(ctx, 585, 500, 18);
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
