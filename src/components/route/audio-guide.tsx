"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlayIcon,
  PauseIcon,
  SquareIcon,
  SkipForwardIcon,
  SkipBackIcon,
  HeadphonesIcon,
  GaugeIcon,
  RepeatIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLanguage, SPEECH_LANG, type Language } from "@/lib/i18n";
import type { RouteStop } from "@/lib/data/routes";

interface AudioGuideProps {
  stops: RouteStop[];
  activeStopId: string | null;
  onSelectStop: (stopIndex: number) => void;
}

const SPEEDS = [0.75, 1, 1.25];

function pickVoice(language: Language): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const target = SPEECH_LANG[language].toLowerCase();
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const base = target.split("-")[0];
  return (
    voices.find((voice) => voice.lang.toLowerCase() === target) ??
    voices.find((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith(base)) ??
    null
  );
}

export function AudioGuide({
  stops,
  activeStopId,
  onSelectStop,
}: AudioGuideProps) {
  const { t, language } = useLanguage();
  const [currentIndex, setCurrentIndex] = React.useState<number | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [supported, setSupported] = React.useState(true);
  const [rate, setRate] = React.useState(1);
  const [autoNext, setAutoNext] = React.useState(true);
  const [voiceReady, setVoiceReady] = React.useState(false);
  const [voicesCount, setVoicesCount] = React.useState<number | null>(null);

  const utteranceRef = React.useRef<SpeechSynthesisUtterance | null>(null);
  const speechTokenRef = React.useRef(0);
  const autoNextRef = React.useRef(autoNext);
  const rateRef = React.useRef(rate);

  React.useEffect(() => {
    autoNextRef.current = autoNext;
  }, [autoNext]);

  React.useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      speechTokenRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const update = () => {
      setVoicesCount(window.speechSynthesis.getVoices().length);
      setVoiceReady(true);
    };
    const timer = setTimeout(update, 300);
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => {
      clearTimeout(timer);
      window.speechSynthesis.removeEventListener("voiceschanged", update);
    };
  }, []);

  function speakIndex(index: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (index < 0 || index >= stops.length) return;
    const token = ++speechTokenRef.current;
    window.speechSynthesis.cancel();
    const stop = stops[index];
    const text =
      language === "fr"
        ? (stop.narrationFr ?? stop.narration)
        : language === "ar"
          ? (stop.narrationAr ?? stop.narration)
          : stop.narration;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG[language];
    utterance.rate = rateRef.current;
    const voice = pickVoice(language);
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      if (token !== speechTokenRef.current) return;
      if (autoNextRef.current && index < stops.length - 1) {
        setCurrentIndex(index + 1);
        onSelectStop(index + 1);
        speakIndex(index + 1);
      } else {
        setCurrentIndex(null);
        setIsPlaying(false);
      }
    };
    utterance.onerror = (event) => {
      if (token !== speechTokenRef.current) return;
      setCurrentIndex(null);
      setIsPlaying(false);
      const noVoices =
        window.speechSynthesis.getVoices().length === 0 &&
        event.error !== "canceled" &&
        event.error !== "interrupted";
      if (noVoices) {
        toast.error(t("route.noVoices"));
      } else if (event.error === "not-allowed") {
        toast.error(t("route.audioUnsupported"));
      }
    };
    utteranceRef.current = utterance;
    setCurrentIndex(index);
    onSelectStop(index);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  const toggle = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else if (currentIndex !== null) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
    } else {
      const startIndex = activeStopId
        ? Math.max(
            0,
            stops.findIndex((s) => s.id === activeStopId),
          )
        : 0;
      speakIndex(startIndex);
    }
  };

  const stopAll = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    speechTokenRef.current += 1;
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setCurrentIndex(null);
    setIsPlaying(false);
  };

  const skip = (direction: 1 | -1) => {
    const next = currentIndex === null ? 0 : currentIndex + direction;
    if (next >= 0 && next < stops.length) {
      speakIndex(next);
    }
  };

  const changeRate = () => {
    const next = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length];
    rateRef.current = next;
    setRate(next);
    if (currentIndex !== null) {
      speakIndex(currentIndex);
    }
  };

  if (!supported) {
    return (
      <div className="glass-panel rounded-2xl border border-dashed border-terracotta/30 p-4 text-sm text-muted-foreground">
        <HeadphonesIcon className="mb-1 size-5 text-terracotta" />
        {t("route.audioUnsupported")}
      </div>
    );
  }

  const currentStop = currentIndex !== null ? stops[currentIndex] : null;
  const progress =
    currentIndex !== null ? ((currentIndex + 1) / stops.length) * 100 : 0;

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl p-5">
      <div
        className="pointer-events-none absolute -start-16 -top-16 size-44 rounded-full bg-cyan/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -end-20 -bottom-20 size-44 rounded-full bg-terracotta/10 blur-3xl"
        aria-hidden
      />

      <div className="relative flex items-start gap-3">
        <span className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan to-sky-400 text-[#04121f] shadow-[0_0_26px_-8px_rgba(56,189,248,0.85)]">
          {isPlaying && (
            <span className="voice-ring absolute inset-0 rounded-2xl bg-cyan/35" />
          )}
          <HeadphonesIcon className="relative size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-foreground">{t("route.audioGuide")}</h3>
          <p className="text-xs text-muted-foreground">
            {t("route.audioGuide.desc")}
            {!voiceReady && " ·"}
          </p>
          {voicesCount === 0 && (
            <p className="glass-chip mt-2 rounded-lg border-terracotta/25 px-3 py-1.5 text-xs font-medium text-terracotta ring-1 ring-terracotta/15">
              {t("route.noVoices")}
            </p>
          )}
        </div>
        {!voiceReady && (
          <span className="mt-1 size-2 animate-pulse rounded-full bg-cyan/70 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
        )}
      </div>

      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <Button
          onClick={toggle}
          className="h-9 rounded-full bg-gradient-to-r from-cyan to-sky-400 px-5 font-semibold text-[#04121f] shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)] transition-all hover:brightness-110"
          size="lg"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
          {isPlaying ? t("route.pause") : t("route.play")}
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => skip(-1)}
            disabled={currentIndex === null || currentIndex === 0}
            aria-label={t("route.prevStop")}
            className="glass-chip size-9 rounded-full text-foreground hover:border-cyan/30 hover:bg-cyan/10"
          >
            <SkipBackIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => skip(1)}
            disabled={
              currentIndex !== null && currentIndex === stops.length - 1
            }
            aria-label={t("route.nextStop")}
            className="glass-chip size-9 rounded-full text-foreground hover:border-cyan/30 hover:bg-cyan/10"
          >
            <SkipForwardIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={stopAll}
            aria-label={t("route.stop")}
            className="glass-chip size-9 rounded-full text-foreground hover:border-terracotta/40 hover:bg-terracotta/10"
          >
            <SquareIcon />
          </Button>
        </div>
        <div className="ms-auto flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={changeRate}
            aria-label={t("route.speed")}
            className="h-9 rounded-full text-muted-foreground hover:bg-white/5 hover:text-foreground"
          >
            <GaugeIcon className="size-4 text-cyan" />
            <span className="text-xs font-semibold tabular-nums">
              {rate}×
            </span>
          </Button>
          <Button
            variant={autoNext ? "default" : "ghost"}
            size="sm"
            onClick={() => setAutoNext((value) => !value)}
            aria-pressed={autoNext}
            aria-label={t("route.autoNext")}
            title={t("route.autoNext")}
            className={
              autoNext
                ? "h-9 rounded-full bg-cyan/15 text-cyan ring-1 ring-cyan/30 hover:bg-cyan/25"
                : "h-9 rounded-full text-muted-foreground hover:bg-white/5 hover:text-foreground"
            }
          >
            <RepeatIcon className="size-4" />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {currentStop && (
          <motion.div
            key={currentStop.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-strong relative mt-4 overflow-hidden rounded-2xl px-4 py-3 ring-1 ring-cyan/15"
          >
            <span className="absolute inset-y-0 start-0 w-1 bg-gradient-to-b from-cyan to-terracotta" />
            <p className="flex items-center justify-between gap-2 text-[0.65rem] font-semibold uppercase tracking-widest text-cyan">
              <span className="flex items-center gap-1.5">
                <motion.span
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="inline-block size-1.5 rounded-full bg-cyan shadow-[0_0_8px_rgba(56,189,248,0.9)]"
                />
                {t("route.nowPlaying")}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {currentIndex! + 1} {t("route.stopOf")} {stops.length}
              </span>
            </p>
            <p className="truncate text-sm font-medium text-foreground">
              {currentStop.name}
              <span className="font-arabic ms-2 text-terracotta" dir="rtl">
                {currentStop.nameAr}
              </span>
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan to-terracotta shadow-[0_0_12px_rgba(56,189,248,0.7)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
