"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { MicIcon, XIcon } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { useVoiceAssistant } from "@/lib/voice-assistant";
import { VoiceAssistantPanel } from "@/components/voice/voice-assistant-panel";

export function VoiceLauncher() {
  const { t } = useLanguage();
  const state = useVoiceAssistant();
  const [open, setOpen] = React.useState(false);
  const active = state.status === "listening" || state.status === "speaking";

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="glass-strong glow-border fixed bottom-6 end-6 z-50 flex size-12 items-center justify-center rounded-full border-cyan/30 text-white shadow-[0_10px_30px_-12px_rgba(56,189,248,0.6)] sm:bottom-8 sm:end-8"
        aria-label={t("nav.ask")}
      >
        {active && (
          <motion.span
            className="absolute inset-0 rounded-full border border-cyan/40"
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        )}
        <span className="relative flex size-7 items-center justify-center rounded-full bg-cyan/20 text-cyan">
          <MicIcon className="size-4" />
        </span>
      </motion.button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="glass-strong max-h-[92vh] overflow-y-auto border-white/15 p-3 sm:max-w-2xl sm:p-5"
        >
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.close")}
              className="absolute end-3 top-3 z-10 rounded-full text-muted-foreground hover:bg-white/10 hover:text-white"
            >
              <XIcon className="size-4" />
            </Button>
          </DialogClose>
          <div className="pe-8">
            <VoiceAssistantPanel compact />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
