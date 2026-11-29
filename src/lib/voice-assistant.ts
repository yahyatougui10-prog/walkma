"use client";

import * as React from "react";
import { SPEECH_LANG, type Language } from "@/lib/i18n";

export type VoiceLanguage = Language | "darija";

export type AssistantStatus =
  | "idle"
  | "listening"
  | "transcribing"
  | "thinking"
  | "speaking"
  | "paused"
  | "error";

export type VoiceErrorKey =
  | "mic-denied"
  | "mic-unavailable"
  | "no-speech"
  | "no-recognition"
  | "ai-not-configured"
  | "ai-error"
  | "speech-unsupported"
  | "recording-failed"
  | null;

export interface AssistantTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
}

export interface VoiceAssistantState {
  status: AssistantStatus;
  turns: AssistantTurn[];
  liveTranscript: string;
  answer: string;
  errorKey: VoiceErrorKey;
  errorDetail: string | null;
  language: VoiceLanguage;
  rate: number;
  autoSpeak: boolean;
  recognitionSupported: boolean;
  synthesisSupported: boolean;
  recorderSupported: boolean;
  micPermission: "unknown" | "granted" | "denied" | "prompt";
  listeningMode: "web-speech" | "media-recorder" | null;
  voices: VoiceOption[];
  selectedVoiceURI: string | null;
}

interface SpeechResultLike {
  isFinal: boolean;
  0?: { transcript?: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechResultLike>;
}

interface SpeechRecognitionErrorLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const SPEECH_LANG_VOICE: Record<VoiceLanguage, string> = {
  ...SPEECH_LANG,
  darija: "ar-MA",
};

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const INITIAL_STATE: VoiceAssistantState = {
  status: "idle",
  turns: [],
  liveTranscript: "",
  answer: "",
  errorKey: null,
  errorDetail: null,
  language: "en",
  rate: 1,
  autoSpeak: true,
  recognitionSupported: false,
  synthesisSupported: false,
  recorderSupported: false,
  micPermission: "unknown",
  listeningMode: null,
  voices: [],
  selectedVoiceURI: null,
};

/**
 * A single controller owns the microphone, the network request and speech
 * synthesis. Every voice UI in the app shares this state, so two microphones
 * or two answers can never run at the same time.
 */
class VoiceAssistantController {
  private state: VoiceAssistantState = INITIAL_STATE;
  private listeners = new Set<() => void>();
  private recognition: SpeechRecognitionLike | null = null;
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private activeSession: symbol | null = null;
  private requestController: AbortController | null = null;
  private speechToken: symbol | null = null;
  private micPermissionStatus: PermissionStatus | null = null;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.state;

  getServerSnapshot = () => INITIAL_STATE;

  private patch(next: Partial<VoiceAssistantState>) {
    this.state = { ...this.state, ...next };
    this.listeners.forEach((listener) => listener());
  }

  refreshSupport = () => {
    if (typeof window === "undefined") return;
    const hasMedia =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia);
    this.patch({
      recognitionSupported: Boolean(getRecognitionConstructor()),
      synthesisSupported: "speechSynthesis" in window,
      recorderSupported: hasMedia && typeof MediaRecorder !== "undefined",
    });
    this.loadVoices();
    if (navigator.permissions?.query) {
      void navigator.permissions
        .query({ name: "microphone" as unknown as PermissionName })
        .then((permission) => {
          const applyPermission = () => {
            const state = permission.state;
            this.patch({
              micPermission:
                state === "granted" || state === "denied" || state === "prompt"
                  ? state
                  : "unknown",
            });
          };
          // Replace the previous handler instead of stacking one per mount.
          if (this.micPermissionStatus) {
            this.micPermissionStatus.onchange = null;
          }
          this.micPermissionStatus = permission;
          permission.onchange = applyPermission;
          applyPermission();
        })
        .catch(() => {
          // Permission API is optional; getUserMedia will ask instead.
        });
    }
  };

  private loadVoices() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    this.patch({
      voices: voices.map((voice) => ({
        uri: voice.voiceURI,
        name: voice.name,
        lang: voice.lang,
      })),
    });
    if (!voices.length) {
      window.speechSynthesis.addEventListener?.(
        "voiceschanged",
        () => this.loadVoices(),
        { once: true },
      );
    }
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    if (this.state.selectedVoiceURI) {
      const selected = voices.find(
        (voice) => voice.voiceURI === this.state.selectedVoiceURI,
      );
      if (selected) return selected;
    }
    const target = SPEECH_LANG_VOICE[this.state.language].toLowerCase();
    const base = target.split("-")[0];
    return (
      voices.find((voice) => voice.lang.toLowerCase() === target) ??
      voices.find((voice) =>
        voice.lang.toLowerCase().replace("_", "-").startsWith(base),
      ) ??
      null
    );
  }

  private fail(errorKey: VoiceErrorKey, detail?: string) {
    this.activeSession = null;
    this.cleanupMic();
    this.speechToken = null;
    this.patch({
      status: "error",
      errorKey,
      errorDetail: detail?.slice(0, 300) ?? null,
      liveTranscript: "",
      listeningMode: null,
    });
  }

  private cleanupMic() {
    try {
      this.recognition?.abort();
    } catch {
      // Recognition may already be stopped.
    }
    this.recognition = null;
    if (this.recorder && this.recorder.state !== "inactive") {
      try {
        this.recorder.stop();
      } catch {
        // Recorder may already be stopped.
      }
    }
    this.recorder = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }

  private cancelSpeech() {
    this.speechToken = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  private abortRequest() {
    this.requestController?.abort();
    this.requestController = null;
  }

  setLanguage = (language: VoiceLanguage) => {
    this.cancelSpeech();
    this.patch({
      language,
      status:
        this.state.status === "speaking" || this.state.status === "paused"
          ? "idle"
          : this.state.status,
      errorKey: null,
      errorDetail: null,
    });
  };

  setRate = (rate: number) => {
    const next = Math.min(2, Math.max(0.5, rate));
    this.patch({ rate: next });
    if (
      (this.state.status === "speaking" || this.state.status === "paused") &&
      this.state.answer
    ) {
      this.speak(this.state.answer);
    }
  };

  setVoice = (uri: string) => {
    this.patch({ selectedVoiceURI: uri || null });
    if (
      (this.state.status === "speaking" || this.state.status === "paused") &&
      this.state.answer
    ) {
      this.speak(this.state.answer);
    }
  };

  setAutoSpeak = (autoSpeak: boolean) => {
    this.patch({ autoSpeak });
  };

  clearConversation = () => {
    this.abortRequest();
    this.activeSession = null;
    this.cancelSpeech();
    this.cleanupMic();
    this.patch({
      status: "idle",
      turns: [],
      liveTranscript: "",
      answer: "",
      errorKey: null,
      errorDetail: null,
      listeningMode: null,
    });
  };

  async startListening() {
    if (this.state.status === "listening") {
      this.stopListening();
      return;
    }

    // Pressing the mic while speaking interrupts the answer.
    this.cancelSpeech();
    this.abortRequest();
    this.cleanupMic();

    const Recognition = getRecognitionConstructor();
    const hasRecorder =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";
    if (!Recognition && !hasRecorder) {
      this.fail("no-recognition");
      return;
    }

    if (navigator.permissions?.query && (Recognition || hasRecorder)) {
      try {
        const permission = await navigator.permissions.query({
          name: "microphone" as unknown as PermissionName,
        });
        if (permission.state === "denied") {
          this.patch({ micPermission: "denied" });
          this.fail("mic-denied");
          return;
        }
      } catch {
        // The Permission API is not available everywhere.
      }
    }

    const token = Symbol("listening");
    this.activeSession = token;
    this.patch({
      status: "listening",
      errorKey: null,
      errorDetail: null,
      liveTranscript: "",
      answer: "",
      listeningMode: null,
    });

    if (Recognition) {
      this.startWebSpeech(Recognition, token);
      return;
    }
    await this.startRecorder(token);
  }

  private startWebSpeech(
    Recognition: SpeechRecognitionConstructor,
    token: symbol,
  ) {
    let recognition: SpeechRecognitionLike;
    try {
      recognition = new Recognition();
    } catch {
      this.fail("no-recognition");
      return;
    }

    recognition.lang = SPEECH_LANG_VOICE[this.state.language];
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    this.recognition = recognition;
    let finalText = "";

    recognition.onstart = () => {
      if (this.activeSession === token) {
        this.patch({ status: "listening", listeningMode: "web-speech" });
      }
    };

    recognition.onresult = (event) => {
      if (this.activeSession !== token) return;
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) final += transcript;
        else interim += transcript;
      }
      if (final) finalText += `${final} `;
      this.patch({ liveTranscript: `${finalText}${interim}`.trim() });
      if (final) {
        try {
          recognition.stop();
        } catch {
          // onend still fires when the engine stops on its own.
        }
      }
    };

    recognition.onerror = (event) => {
      if (this.activeSession !== token) return;
      const error = event.error;
      if (error === "not-allowed" || error === "service-not-allowed") {
        this.patch({ micPermission: "denied" });
        this.fail("mic-denied");
      } else if (error === "no-speech") {
        this.fail("no-speech");
      } else if (error === "audio-capture") {
        this.fail("mic-unavailable");
      } else if (error === "network" && this.state.recorderSupported) {
        // Browser recognition often depends on a network service. Fall back to
        // the server transcription endpoint with a fresh microphone session.
        this.recognition = null;
        this.activeSession = null;
        try {
          recognition.abort();
        } catch {
          // Ignore.
        }
        void this.startRecorder(Symbol("recorder-fallback"));
      } else if (error !== "aborted") {
        this.fail("ai-error", event.message);
      }
    };

    recognition.onend = () => {
      if (this.activeSession !== token) return;
      this.recognition = null;
      const question = finalText.trim();
      this.activeSession = null;
      if (question) {
        void this.ask(question);
      } else if (this.state.status === "listening") {
        this.patch({ status: "idle", liveTranscript: "", listeningMode: null });
      }
    };

    try {
      recognition.start();
    } catch {
      this.fail("no-recognition");
    }
  }

  private async startRecorder(token: symbol) {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const denied =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" ||
          error.name === "PermissionDeniedError");
      this.patch({ micPermission: denied ? "denied" : this.state.micPermission });
      this.fail(denied ? "mic-denied" : "mic-unavailable");
      return;
    }

    if (this.activeSession !== token) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    this.stream = stream;
    this.patch({ micPermission: "granted" });

    try {
      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const mimeType = preferredTypes.find((type) =>
        MediaRecorder.isTypeSupported?.(type),
      );
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      this.recorder = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => this.fail("recording-failed");
      recorder.onstop = () => {
        const blob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        this.stream?.getTracks().forEach((track) => track.stop());
        this.stream = null;
        this.recorder = null;
        if (this.activeSession !== token) return;
        this.activeSession = null;
        if (!blob.size) {
          this.fail("no-speech");
          return;
        }
        void this.transcribeAndAsk(blob);
      };
      recorder.start();
      this.patch({ status: "listening", listeningMode: "media-recorder" });
    } catch {
      this.fail("recording-failed");
    }
  }

  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore engines that already stopped.
      }
      return;
    }
    if (this.recorder && this.recorder.state !== "inactive") {
      try {
        this.recorder.stop();
      } catch {
        this.fail("recording-failed");
      }
      return;
    }
    this.activeSession = null;
    if (this.state.status === "listening") {
      this.patch({ status: "idle", liveTranscript: "", listeningMode: null });
    }
  }

  private async transcribeAndAsk(blob: Blob) {
    const token = Symbol("transcribing");
    this.activeSession = token;
    this.patch({ status: "transcribing", liveTranscript: "" });
    const controller = new AbortController();
    this.requestController = controller;
    try {
      const form = new FormData();
      form.append("audio", blob, "walkma-voice.webm");
      form.append("language", this.state.language);
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const data = (await response.json()) as {
        text?: string;
        error?: string;
        code?: string;
      };
      if (this.activeSession !== token) return;
      if (!response.ok || !data.text) {
        this.fail(
          data.code === "AI_NOT_CONFIGURED" ? "ai-not-configured" : "ai-error",
          data.error,
        );
        return;
      }
      this.patch({ liveTranscript: data.text });
      await this.ask(data.text, token);
    } catch (error) {
      if (this.activeSession === token && !controller.signal.aborted) {
        this.fail("ai-error", error instanceof Error ? error.message : undefined);
      }
    } finally {
      this.requestController = null;
    }
  }

  async ask(question: string, existingToken?: symbol) {
    const text = question.trim();
    if (!text) return;
    const token = existingToken ?? Symbol("question");
    // A typed question supersedes any live microphone session.
    if (this.state.status === "listening") this.cleanupMic();
    this.activeSession = token;
    this.cancelSpeech();
    this.abortRequest();

    const userTurn: AssistantTurn = {
      id: makeId(),
      role: "user",
      text,
    };
    const turns = [...this.state.turns, userTurn].slice(-12);
    this.patch({
      turns,
      status: "thinking",
      liveTranscript: "",
      answer: "",
      errorKey: null,
      errorDetail: null,
      listeningMode: null,
    });

    const controller = new AbortController();
    this.requestController = controller;
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          language: this.state.language,
          history: turns
            .slice(0, -1)
            .map(({ role, text: content }) => ({ role, content })),
        }),
      });
      const data = (await response.json()) as {
        answer?: string;
        error?: string;
        code?: string;
      };
      if (this.activeSession !== token) return;
      if (!response.ok || !data.answer) {
        this.fail(
          data.code === "AI_NOT_CONFIGURED" ? "ai-not-configured" : "ai-error",
          data.error,
        );
        return;
      }

      const answer = data.answer;
      const assistantTurn: AssistantTurn = {
        id: makeId(),
        role: "assistant",
        text: answer,
      };
      this.patch({
        turns: [...turns, assistantTurn].slice(-12),
        answer,
        liveTranscript: text,
      });
      if (this.state.autoSpeak) {
        this.speak(answer);
      } else {
        this.activeSession = null;
        this.patch({ status: "idle" });
      }
    } catch (error) {
      if (this.activeSession === token && !controller.signal.aborted) {
        this.fail("ai-error", error instanceof Error ? error.message : undefined);
      }
    } finally {
      if (this.requestController === controller) {
        this.requestController = null;
      }
    }
  }

  speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.fail("speech-unsupported");
      return;
    }
    this.cancelSpeech();
    const token = Symbol("speaking");
    this.speechToken = token;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG_VOICE[this.state.language];
    utterance.rate = this.state.rate;
    const voice = this.pickVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (this.speechToken === token) this.patch({ status: "speaking" });
    };
    utterance.onend = () => {
      if (this.speechToken !== token) return;
      this.speechToken = null;
      this.patch({ status: "idle" });
    };
    utterance.onerror = (event) => {
      if (this.speechToken !== token) return;
      this.speechToken = null;
      if (event.error === "canceled" || event.error === "interrupted") return;
      if (!window.speechSynthesis.getVoices().length) {
        this.fail("speech-unsupported");
      } else {
        this.fail("ai-error", event.error);
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  toggleSpeech = () => {
    if (this.state.status === "speaking") {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.pause();
      }
      this.patch({ status: "paused" });
      return;
    }
    if (this.state.status === "paused") {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.resume();
      }
      this.patch({ status: "speaking" });
      return;
    }
    if (this.state.answer) this.speak(this.state.answer);
  };

  stopSpeech = () => {
    this.cancelSpeech();
    if (this.state.status === "speaking" || this.state.status === "paused") {
      this.patch({ status: "idle" });
    }
  };

  replay = () => {
    if (this.state.answer) this.speak(this.state.answer);
  };
}

export const voiceAssistant = new VoiceAssistantController();

export function useVoiceAssistant() {
  React.useEffect(() => {
    voiceAssistant.refreshSupport();
  }, []);
  return React.useSyncExternalStore(
    voiceAssistant.subscribe,
    voiceAssistant.getSnapshot,
    voiceAssistant.getServerSnapshot,
  );
}
