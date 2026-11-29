import { Hero } from "@/components/landing/hero";
import { FeatureCards, CityPicker } from "@/components/landing/sections";
import { VoiceAssistantPanel } from "@/components/voice/voice-assistant-panel";

export default function Home() {
  return (
    <div className="landing-transparent flex flex-1 flex-col">
      <Hero />
      <section className="mx-auto w-full max-w-3xl px-4 pb-8 sm:px-6" aria-label="WalkMa voice assistant">
        <VoiceAssistantPanel compact />
      </section>
      <FeatureCards />
      <CityPicker />
    </div>
  );
}
