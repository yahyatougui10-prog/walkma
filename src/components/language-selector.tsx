"use client";

import * as React from "react";
import { LanguagesIcon } from "lucide-react";
import { cn } from "cn";
import { useLanguage, LANGUAGES, type Language } from "@/lib/i18n";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSelector({
  includeAudioLabel = false,
  compact = false,
}: {
  includeAudioLabel?: boolean;
  compact?: boolean;
}) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      {includeAudioLabel && (
        <span className="hidden text-sm text-muted-foreground sm:inline">
          {t("route.audioLabel")}
        </span>
      )}
      <Select
        value={language}
        onValueChange={(value) => setLanguage(value as Language)}
      >
        <SelectTrigger
          aria-label={t("route.language")}
          className={cn(
            "border-transparent bg-transparent text-foreground transition-colors hover:bg-white/10 hover:text-foreground",
            compact
              ? "size-9 justify-center gap-0 rounded-full border-transparent bg-transparent px-0 data-[size=default]:h-9 [&>svg:last-child]:hidden"
              : "w-36 px-2.5",
          )}
        >
          <LanguagesIcon className="size-4 shrink-0 text-cyan" />
          <span className={cn(compact && "sr-only")}>
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent className="glass-strong border-white/15 text-foreground">
          {LANGUAGES.map((lang) => (
            <SelectItem
              key={lang.id}
              value={lang.id}
              className="text-foreground focus:bg-cyan/15 focus:text-foreground [&_svg]:text-cyan"
            >
              {lang.flag} {lang.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
