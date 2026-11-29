"use client";

import { FootprintsIcon } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="glass-panel border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 pb-20 pt-5 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-start">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full border border-white/12 bg-white/5 text-cyan">
            <FootprintsIcon className="size-3.5" />
          </span>
          <span className="heading text-sm font-semibold text-foreground">
            WalkMa
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 sm:items-end">
          <p className="font-arabic text-base text-gold" dir="rtl">
            المغرب خطوة بخطوة
          </p>
          <p className="text-xs text-muted-foreground">{t("footer.tagline")}</p>
        </div>
        <p className="text-[0.7rem] text-muted-foreground">
          {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
