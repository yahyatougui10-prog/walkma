import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <div className="glass-panel glow-border relative flex max-w-lg flex-col items-center gap-4 rounded-[2rem] px-8 py-12">
        <div className="pattern-zellij pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden />
        <span className="glow-text heading relative text-7xl font-bold text-cyan">404</span>
        <h1 className="heading relative text-2xl font-bold text-white">
          This alley leads nowhere
        </h1>
        <p className="relative max-w-sm text-muted-foreground">
          The medina is a labyrinth. Let us guide you back.
        </p>
        <Button
          className="relative rounded-full bg-gradient-to-r from-cyan to-blue-600 px-6 text-white shadow-lg shadow-cyan/30"
          asChild
        >
          <Link href="/explore">Explore routes</Link>
        </Button>
      </div>
    </div>
  );
}
