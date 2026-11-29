"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { DownloadIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n";
import {
  drawWalkPortrait,
  downloadCanvas,
  type WalkPortraitData,
} from "@/lib/canvas-poster";

export function WalkPortrait({
  open,
  onOpenChange,
  data,
  onWalkAgain,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: WalkPortraitData | null;
  onWalkAgain: () => void;
}) {
  const { t } = useLanguage();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    if (open && data && canvasRef.current) {
      drawWalkPortrait(canvasRef.current, data);
    }
  }, [open, data]);

  if (!data) return null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className="glass-strong fixed left-1/2 top-1/2 z-50 grid max-h-[92vh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 gap-0 overflow-y-auto rounded-3xl border border-white/10 text-sm text-foreground shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(56,189,248,0.5)] outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          aria-describedby="walk-portrait-description"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>{t("route.portrait.title")}</DialogTitle>
            <DialogDescription id="walk-portrait-description">
              {t("route.portrait.desc")}
            </DialogDescription>
          </DialogHeader>

          <DialogPrimitive.Close asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute end-3 top-3 z-10 rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground"
            >
              <XIcon />
              <span className="sr-only">{t("common.close")}</span>
            </Button>
          </DialogPrimitive.Close>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="relative flex flex-col items-center gap-4 p-4"
          >
            <div
              className="pointer-events-none absolute -start-20 -top-24 size-64 rounded-full bg-terracotta/10 blur-3xl"
              aria-hidden
            />
            <div className="glass-panel relative w-full rounded-2xl p-2 ring-1 ring-white/10">
              <canvas
                ref={canvasRef}
                className="mx-auto h-auto max-h-[58vh] w-auto max-w-full rounded-xl shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)]"
                aria-label={t("route.portrait.title")}
              />
            </div>
            <div className="relative flex flex-wrap items-center justify-center gap-2 pb-2">
              <Button
                size="lg"
                className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] hover:brightness-110"
                onClick={() =>
                  canvasRef.current &&
                  downloadCanvas(
                    canvasRef.current,
                    `walkma-${data.routeName.toLowerCase().replace(/\s+/g, "-")}.png`,
                  )
                }
              >
                <DownloadIcon data-icon="inline-start" />
                {t("route.portrait.download")}
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onWalkAgain}
                className="glass-chip h-9 rounded-full px-5 text-foreground hover:border-cyan/30 hover:bg-cyan/10"
              >
                <RotateCcwIcon data-icon="inline-start" />
                {t("route.portrait.new")}
              </Button>
            </div>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
