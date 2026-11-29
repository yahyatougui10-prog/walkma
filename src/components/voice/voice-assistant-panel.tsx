"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircleIcon,
  GaugeIcon,
  LoaderCircleIcon,
  MicIcon,
  MicOffIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
  SquareIcon,
  Volume2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n";
import {
  voiceAssistant,
  useVoiceAssistant,
  type AssistantStatus,
  type VoiceLanguage,
} from "@/lib/voice-assistant";

const STATUS_TONE: Record<AssistantStatus, string> = {
  idle: "bg-cyan/70",
  listening: "bg-cyan shadow-[0_0_14px_#38bdf8]",
  transcribing: "bg-indigo-400 shadow-[0_0_14px_#818cf8]",
  thinking: "bg-gold shadow-[0_0_14px_#f5c36b]",
  speaking: "bg-terracotta shadow-[0_0_14px_#f08a5d]",
  paused: "bg-sand-dark",
  error: "bg-destructive shadow-[0_0_14px_#fb7185]",
};

const LANGUAGES: { id: VoiceLanguage; key: string }[] = [
  { id: "en", key: "voice.en" },
  { id: "fr", key: "voice.fr" },
  { id: "ar", key: "voice.ar" },
  { id: "darija", key: "voice.darija" },
];

const SUGGESTION_KEYS = [
  "voice.suggestion1",
  "voice.suggestion2",
  "voice.suggestion3",
];

export function VoiceAssistantPanel({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const state = useVoiceAssistant();
  const [draft, setDraft] = React.useState("");

  const busy =
    state.status === "thinking" || state.status === "transcribing";
  const listening = state.status === "listening";
  const speaking = state.status === "speaking";
  const statusLabel = t(`voice.status.${state.status}`);
  const lastUser = [...state.turns].reverse().find((turn) => turn.role === "user");
  const shownQuestion = state.liveTranscript || lastUser?.text || "";
  const answer = state.answer;

  const handleMic = () => {
    if (listening) {
      voiceAssistant.stopListening();
      return;
    }
    void voiceAssistant.startListening();
  };

  const handleSend = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    void voiceAssistant.ask(text);
  };

  return (
    <div
      className={`glass-strong glow-border relative overflow-hidden rounded-[2rem] p-5 sm:p-6 ${className}`}
    >
      <div className="pattern-zellij pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden />
      <div
        className="particle left-[12%] top-0 size-1.5"
        style={{ "--delay": "1s", "--duration": "16s" } as React.CSSProperties}
        aria-hidden
      />
      <div
        className="particle left-[78%] top-0 size-1"
        style={{ "--delay": "5s", "--duration": "22s" } as React.CSSProperties}
        aria-hidden
      />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan to-deep-blue text-white shadow-lg shadow-cyan/25">
            <SparklesIcon className="size-4.5" />
          </span>
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-cyan">
              {t("voice.badge")}
            </p>
            <h2 className={`heading font-semibold text-white ${compact ? "text-lg" : "text-xl"}`}>
              {t("voice.title")}
            </h2>
          </div>
        </div>
        <Badge className="glass-chip gap-1.5 rounded-full px-3 py-1 text-[0.7rem] text-foreground">
          <span className={`size-1.5 rounded-full ${STATUS_TONE[state.status]}`} />
          {statusLabel}
        </Badge>
      </div>

      <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">
        {t("voice.subtitle")}
      </p>

      <div className="relative mt-5 flex flex-col items-center">
        <div className="relative flex size-32 items-center justify-center sm:size-36">
          {listening && (
            <>
              <motion.span
                className="absolute inset-1 rounded-full border border-cyan/50"
                animate={{ scale: [1, 1.16, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.span
                className="absolute inset-4 rounded-full border border-cyan/30"
                animate={{ scale: [1.1, 0.94, 1.1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
              />
            </>
          )}
          {speaking && (
            <motion.span
              className="absolute inset-2 rounded-full border border-terracotta/40"
              animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
          )}
          <motion.button
            type="button"
            onClick={handleMic}
            whileTap={{ scale: 0.94 }}
            aria-label={listening ? t("voice.stop") : t("voice.mic")}
            className={`relative z-10 flex size-24 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 sm:size-28 ${
              listening
                ? "bg-gradient-to-br from-cyan to-blue-600 shadow-[0_0_45px_-6px_rgba(56,189,248,0.85)]"
                : busy
                  ? "bg-gradient-to-br from-gold/80 to-terracotta/80 shadow-lg shadow-gold/25"
                  : "bg-gradient-to-br from-terracotta to-terracotta-dark shadow-[0_0_35px_-10px_rgba(240,138,93,0.9)] hover:shadow-[0_0_45px_-6px_rgba(240,138,93,0.8)]"
            }`}
          >
            {busy ? (
              <LoaderCircleIcon className="size-9 animate-spin" />
            ) : listening ? (
              <MicOffIcon className="size-9" />
            ) : (
              <MicIcon className="size-9" />
            )}
          </motion.button>
        </div>

        <div className="mt-3 flex h-8 items-center gap-1" aria-hidden>
          {Array.from({ length: 15 }).map((_, i) => (
            <span
              key={i}
              className={`wave-bar w-1 rounded-full ${
                listening || speaking || busy
                  ? "bg-gradient-to-t from-cyan/60 to-cyan"
                  : "bg-white/15"
              }`}
              style={
                {
                  height: `${10 + ((i * 7) % 20)}px`,
                  "--delay": `${i * 0.07}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <p className="mt-1 text-xs font-medium text-muted-foreground">
          {listening ? t("voice.mic") : statusLabel}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[0.7rem] text-muted-foreground/80">
          {state.micPermission === "denied" ? (
            <MicOffIcon className="size-3 text-destructive" />
          ) : (
            <span className="size-1.5 rounded-full bg-emerald-400" />
          )}
          {state.micPermission === "denied"
            ? t("voice.permission.denied")
            : t("voice.permission")}
          {state.listeningMode && ` · ${t(`voice.source.${state.listeningMode}`)}`}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {shownQuestion && (
          <motion.div
            key={shownQuestion}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative mt-4 rounded-2xl border border-cyan/15 bg-cyan/[0.06] px-4 py-3"
            aria-live="polite"
          >
            <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-widest text-cyan">
              {t("voice.live")}
            </p>
            <p className="text-sm leading-relaxed text-foreground">
              {shownQuestion}
              {listening && (
                <motion.span
                  className="ms-1 inline-block h-4 w-0.5 bg-cyan align-middle"
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="relative mt-3 min-h-[84px] rounded-2xl border border-white/10 bg-background/30 p-4"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-widest text-terracotta">
            <Volume2Icon className="size-3.5" />
            {t("voice.response")}
          </p>
          {answer && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={voiceAssistant.toggleSpeech}
                aria-label={
                  speaking ? t("voice.pause") : state.status === "paused" ? t("voice.resume") : t("voice.replay")
                }
                className="rounded-full text-cyan hover:bg-cyan/10"
              >
                {speaking ? <PauseIcon /> : <PlayIcon />}
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={voiceAssistant.stopSpeech}
                aria-label={t("voice.stopSpeaking")}
                className="rounded-full text-muted-foreground hover:bg-white/10"
              >
                <SquareIcon />
              </Button>
            </div>
          )}
        </div>
        <AnimatePresence mode="wait">
          {answer ? (
            <motion.p
              key={answer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm leading-relaxed text-foreground"
              dir={state.language === "ar" || state.language === "darija" ? "rtl" : "ltr"}
            >
              {answer}
            </motion.p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t("voice.answerPlaceholder")}
            </p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {state.errorKey && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="relative mt-3 flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-foreground"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>
              {t(`voice.error.${state.errorKey}`)}
              {state.errorDetail && (
                <span className="mt-1 block text-xs text-muted-foreground">
                  {state.errorDetail}
                </span>
              )}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {state.turns.length === 0 && (
        <div className="relative mt-4">
          <p className="mb-2 text-[0.65rem] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("voice.suggestions")}
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTION_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => void voiceAssistant.ask(t(key))}
                className="glass-chip rounded-full px-3 py-1.5 text-xs text-foreground transition-all hover:glow-border hover:text-white"
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="relative mt-4 flex items-center gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t("voice.promptPlaceholder")}
          aria-label={t("voice.promptPlaceholder")}
          className="h-11 min-w-0 flex-1 rounded-full border border-white/10 bg-background/40 px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:border-cyan/50 focus-visible:outline-none"
        />
        <Button
          type="submit"
          size="icon-lg"
          disabled={!draft.trim() || busy}
          aria-label={t("voice.send")}
          className="size-11 rounded-full bg-gradient-to-br from-cyan to-blue-600 text-white shadow-lg shadow-cyan/25"
        >
          <SendIcon className="size-4" />
        </Button>
      </form>

      <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
        <Select
          value={state.language}
          onValueChange={(value) =>
            voiceAssistant.setLanguage(value as VoiceLanguage)
          }
        >
          <SelectTrigger
            className="h-8 w-auto rounded-full border-white/10 bg-white/5 text-xs"
            aria-label={t("voice.language")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.id} value={lang.id}>
                {t(lang.key)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {state.voices.length > 0 && (
          <Select
            value={state.selectedVoiceURI ?? "auto"}
            onValueChange={(value) => voiceAssistant.setVoice(value)}
          >
            <SelectTrigger
              className="h-8 w-auto max-w-40 rounded-full border-white/10 bg-white/5 text-xs"
              aria-label={t("voice.voice")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">{t("voice.voice")} · Auto</SelectItem>
              {state.voices.slice(0, 60).map((voice) => (
                <SelectItem key={voice.uri} value={voice.uri}>
                  {voice.name} ({voice.lang})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select
          value={String(state.rate)}
          onValueChange={(value) => voiceAssistant.setRate(Number(value))}
        >
          <SelectTrigger
            className="h-8 w-auto rounded-full border-white/10 bg-white/5 text-xs"
            aria-label={t("voice.speed")}
          >
            <GaugeIcon className="size-3.5 text-cyan" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[0.75, 1, 1.25, 1.5].map((rate) => (
              <SelectItem key={rate} value={String(rate)}>
                {rate}×
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <button
          type="button"
          onClick={() => voiceAssistant.setAutoSpeak(!state.autoSpeak)}
          aria-pressed={state.autoSpeak}
          className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-all ${
            state.autoSpeak
              ? "border-cyan/30 bg-cyan/10 text-cyan"
              : "border-white/10 bg-white/5 text-muted-foreground"
          }`}
        >
          <Volume2Icon className="size-3.5" />
          {t("voice.autoSpeak")}
        </button>

        {state.turns.length > 0 && (
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={voiceAssistant.clearConversation}
            aria-label={t("voice.clear")}
            title={t("voice.clear")}
            className="ms-auto rounded-full text-muted-foreground hover:bg-white/10"
          >
            <RotateCcwIcon />
          </Button>
        )}
      </div>

      <p className="relative mt-3 text-[0.7rem] leading-relaxed text-muted-foreground/70">
        {t("voice.disclaimer")}
      </p>
    </div>
  );
}
