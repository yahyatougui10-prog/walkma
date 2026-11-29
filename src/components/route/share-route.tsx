"use client";

import * as React from "react";
import { Share2Icon, XIcon } from "lucide-react";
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
  drawShareCard,
  downloadCanvas,
  type ShareCardData,
} from "@/lib/canvas-poster";

export function ShareRoute({ data }: { data: ShareCardData }) {
  const { t } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const canNativeShare =
    typeof navigator !== "undefined" &&
    "canShare" in navigator &&
    "share" in navigator;

  React.useEffect(() => {
    if (open && canvasRef.current) {
      drawShareCard(canvasRef.current, data);
    }
  }, [open, data]);

  const handleNativeShare = React.useCallback(async () => {
    if (!canvasRef.current || !navigator.share) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current!.toBlob((b) => resolve(b), "image/png"),
      );
      if (blob) {
        const file = new File([blob], "walkma-route.png", { type: "image/png" });
        await navigator.share({
          files: [file],
          title: `${data.routeName} · WalkMa`,
          text: data.tagline,
        });
      }
    } catch {
      // user cancelled or share failed; card stays open
    }
  }, [data]);

  return (
    <>
      <Button
        variant="outline"
        size="lg"
        onClick={() => setOpen(true)}
        className="glass-chip h-9 rounded-full text-foreground hover:border-cyan/30 hover:bg-cyan/10"
      >
        <Share2Icon data-icon="inline-start" className="text-cyan" />
        {t("route.share")}
      </Button>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPortal>
          <DialogOverlay />
          <DialogPrimitive.Content
            className="glass-strong fixed left-1/2 top-1/2 z-50 grid max-h-[92vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-3xl border border-white/10 p-5 text-sm text-foreground shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(56,189,248,0.5)] outline-none sm:p-6 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
            aria-describedby="share-route-description"
          >
            <div
              className="pointer-events-none absolute -start-20 -top-24 size-64 rounded-full bg-cyan/10 blur-3xl"
              aria-hidden
            />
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

            <DialogHeader className="relative pe-10">
              <DialogTitle className="heading text-2xl font-bold text-foreground glow-text">
                {data.routeName}
              </DialogTitle>
              <DialogDescription
                id="share-route-description"
                className="text-muted-foreground"
              >
                {t("route.portrait.desc")}
              </DialogDescription>
            </DialogHeader>

            <div className="relative flex flex-col items-center gap-3">
              <div className="glass-panel w-full rounded-2xl p-2 ring-1 ring-white/10">
                <canvas
                  ref={canvasRef}
                  className="mx-auto h-auto max-h-[55vh] w-auto max-w-full rounded-xl shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)]"
                  aria-label={data.routeName}
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {canNativeShare && (
                  <Button
                    size="lg"
                    className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] hover:brightness-110"
                    onClick={handleNativeShare}
                  >
                    <Share2Icon data-icon="inline-start" />
                    {t("route.share")}
                  </Button>
                )}
                <Button
                  variant={canNativeShare ? "outline" : "default"}
                  size="lg"
                  className={
                    canNativeShare
                      ? "glass-chip h-9 rounded-full px-5 text-foreground hover:border-cyan/30 hover:bg-cyan/10"
                      : "h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] hover:brightness-110"
                  }
                  onClick={() =>
                    canvasRef.current &&
                    downloadCanvas(
                      canvasRef.current,
                      `walkma-${data.routeName.toLowerCase().replace(/\s+/g, "-")}.png`,
                    )
                  }
                >
                  {t("route.portrait.download")}
                </Button>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </DialogPrimitive.Root>
    </>
  );
}
