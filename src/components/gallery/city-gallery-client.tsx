"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MapPinIcon,
  CameraIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Star8, OrnamentDivider } from "@/components/ornaments";
import { useLanguage } from "@/lib/i18n";
import type { GalleryCity, GalleryPhoto } from "@/lib/gallery";

function PhotoFrame({
  photo,
  color,
  priority = false,
  onOpen,
}: {
  photo: GalleryPhoto;
  color: string;
  priority?: boolean;
  onOpen: () => void;
}) {
  const [failed, setFailed] = React.useState(false);
  const [ready, setReady] = React.useState(false);

  if (failed) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="pattern-khatim glass-panel flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 rounded-2xl text-center transition-colors hover:border-terracotta/50"
        style={{ backgroundColor: `${color}22` }}
        aria-label={photo.title}
      >
        <Star8 className="size-6 text-terracotta/80" />
        <p className="px-4 text-sm font-medium text-foreground">{photo.title}</p>
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileHover={{ y: -4 }}
      className="group relative block aspect-[3/2] w-full overflow-hidden rounded-2xl border border-white/15 shadow-lg shadow-black/40"
      aria-label={photo.title}
    >
      <Image
        src={photo.thumbnail_url}
        alt={photo.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={priority}
        loading={priority ? undefined : "lazy"}
        className={`object-cover transition-all duration-700 group-hover:scale-105 ${
          ready ? "opacity-100 blur-0" : "opacity-0 blur-md"
        }`}
        onLoad={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      {!ready && !failed && (
        <div className="absolute inset-0 animate-pulse bg-white/5" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/25 to-transparent" />
      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-start">
        <p className="line-clamp-2 text-sm font-semibold text-white text-shadow-sm">
          {photo.title}
        </p>
        <span className="glass-chip flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors group-hover:border-terracotta/50 group-hover:text-terracotta">
          <CameraIcon className="size-4" />
        </span>
      </div>
      <span className="glass-chip absolute start-2.5 top-2.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold text-sand">
        {photo.photographer.slice(0, 18)}
      </span>
    </motion.button>
  );
}

export function CityGalleryClient({
  city,
  routeCount,
  cityColor,
}: {
  city: GalleryCity;
  routeCount: number;
  cityColor: string;
}) {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const openPhoto = openIndex !== null ? city.gallery[openIndex] : null;

  const step = (direction: 1 | -1) => {
    if (openIndex === null) return;
    const next = (openIndex + direction + city.gallery.length) % city.gallery.length;
    setOpenIndex(next);
  };

  React.useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex]);

  return (
    <div className="flex flex-1 flex-col">
      <section className="relative flex min-h-[55vh] items-end overflow-hidden text-white">
        <Image
          src={city.cover_image.thumbnail_url}
          alt={`${city.name} cover — ${city.cover_image.title}`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/25" />
        <div className="pattern-khatim-dark absolute inset-0 opacity-50" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6">
          <Link
            href="/#cities"
            className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4 rtl:-scale-x-100" />
            {t("cities.title")}
          </Link>
          <h1 className="heading mt-3 text-5xl font-bold text-white drop-shadow-lg glow-text sm:text-6xl">
            {city.name}
          </h1>
          <p className="font-arabic mt-1 text-2xl text-gold/90" dir="rtl">
            {city.name_ar}
          </p>
          <p className="mt-2 max-w-xl text-lg text-sand/90 text-shadow-sm">
            {city.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Badge className="glass-chip h-7 border-white/15 px-3 text-foreground">
              <CameraIcon className="size-3.5 text-cyan" />
              {city.gallery.length} {t("gallery.photos")}
            </Badge>
            <Badge className="glass-chip h-7 border-white/15 px-3 text-foreground">
              <MapPinIcon className="size-3.5 text-terracotta" />
              {routeCount} {t("cities.routes")}
            </Badge>
            <Button
              asChild
              size="lg"
              className="h-11 rounded-full bg-gradient-to-r from-cyan to-blue-600 px-6 text-white shadow-lg shadow-cyan/30 hover:opacity-90"
            >
              <Link href={`/explore?city=${city.id}`}>
                {t("gallery.exploreRoutes")}
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {city.cover_image.attribution}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="heading text-3xl font-bold text-foreground">
            {city.name} · {t("gallery.photos")}
          </h2>
          <div className="mt-3">
            <OrnamentDivider />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {city.gallery.map((photo, index) => (
            <PhotoFrame
              key={photo.id}
              photo={photo}
              color={cityColor}
              priority={index < 3}
              onOpen={() => setOpenIndex(index)}
            />
          ))}
        </div>
      </section>

      <Dialog open={openPhoto !== null} onOpenChange={(open) => !open && setOpenIndex(null)}>
        <DialogContent className="glass-strong max-w-5xl overflow-y-auto rounded-3xl border-white/15 p-0 text-foreground">
          <DialogTitle className="sr-only">
            {openPhoto?.title ?? t("gallery.photos")}
          </DialogTitle>
          {openPhoto && (
            <div className="flex flex-col">
              <div className="relative h-[45vh] w-full sm:aspect-[16/10] sm:h-auto sm:max-h-[55vh]">
                <Image
                  src={openPhoto.image_url}
                  alt={openPhoto.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col gap-3 border-t border-white/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="heading text-xl font-bold text-foreground">
                      {openPhoto.title}
                    </h3>
                    <p className="text-xs font-medium text-terracotta">
                      {openPhoto.landmark}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => step(-1)}
                      aria-label={t("route.moveUp")}
                      className="rounded-full border-white/15 bg-white/5 text-foreground hover:bg-white/10 hover:text-foreground"
                    >
                      <ArrowLeftIcon className="rtl:-scale-x-100" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => step(1)}
                      aria-label={t("route.moveDown")}
                      className="rounded-full border-white/15 bg-white/5 text-foreground hover:bg-white/10 hover:text-foreground"
                    >
                      <ArrowRightIcon className="rtl:-scale-x-100" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {openPhoto.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-muted-foreground">
                  <p>{openPhoto.attribution}</p>
                  <a
                    href={openPhoto.file_page}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-cyan transition-colors hover:text-foreground hover:underline"
                  >
                    {t("gallery.viewFile")}
                    <ExternalLinkIcon className="size-3" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
