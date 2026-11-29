"use client";

import * as React from "react";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

export function MoorishArchIcon({
  className = "size-4",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path
        d="M5 20V11a7.5 7.5 0 0 1 7-7.2 7.5 7.5 0 0 1 7 7.2V20h-2V11a5.5 5.5 0 0 0-5-5.3 5.5 5.5 0 0 0-5 5.3V20z"
        fill="currentColor"
      />
      <circle cx="12" cy="14.5" r="1.2" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

export function LanternIcon({
  className = "size-4",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path d="M9 4h6l1.5 4-1.5 8H8l-1.5-8z" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M9 4c0 1.2 1.3 2 3 2s3-.8 3-2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M10 16h4M10 20h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M10 8l4 8M14 8l-4 8" stroke="currentColor" strokeWidth="0.9" opacity="0.5" />
      <circle cx="12" cy="10" r="1" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

export function MintTeaIcon({
  className = "size-4",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path d="M8 5h8l1.5 5-1.5 10H9L7.5 10z" stroke="currentColor" strokeWidth="1.3" fill="none" />
      <path d="M9 10h6M9 14h6" stroke="currentColor" strokeWidth="1" opacity="0.25" />
      <path
        d="M17.5 9a2 2 0 0 0 2 2 2 2 0 0 0-2 2"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="none"
      />
      <path d="M11 4s0-2 2-2" stroke="currentColor" strokeWidth="1" opacity="0.4" fill="none" />
      <path d="M13 4s0-2 2-2" stroke="currentColor" strokeWidth="1" opacity="0.4" fill="none" />
    </svg>
  );
}

export function Star8({
  className = "size-4",
  strokeWidth = 1.4,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <g stroke="currentColor" strokeWidth={strokeWidth}>
        <rect x="5" y="5" width="14" height="14" />
        <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
      </g>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function OrnamentDivider({
  className = "text-terracotta/70",
}: {
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden
    >
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-current opacity-60" />
      <Star8 className="size-3.5" />
      <span className="font-arabic text-lg leading-none">✦</span>
      <Star8 className="size-3.5" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-current opacity-60" />
    </div>
  );
}

/** Deterministic CSS-only particles; motion is disabled by the global reduced-motion rule. */
export function AmbientParticles({
  count = 12,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  const particles = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 94}%`,
        size: i % 3 === 0 ? 3 : 2,
        delay: `${-((i * 2.7) % 18)}s`,
        duration: `${14 + (i % 6) * 3}s`,
        drift: `${((i % 5) - 2) * 18}px`,
      })),
    [count],
  );

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden
    >
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="particle"
          style={
            {
              insetInlineStart: particle.left,
              top: "100%",
              width: particle.size,
              height: particle.size,
              "--delay": particle.delay,
              "--duration": particle.duration,
              "--drift": particle.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Shared entrance animation for landing content. Transform motion is disabled for reduced-motion users. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 20,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Counts real, derived values up when they scroll into view. */
export function AnimatedCount({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const display = useTransform(count, (latest) => String(Math.round(latest)));

  React.useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 1.1, ease: "easeOut" });
    return () => controls.stop();
  }, [count, inView, reduceMotion, value]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}

export function SectionIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-12 text-center">
      {eyebrow && (
        <Reveal>
          <span className="glass-chip glow-border mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan">
            <Star8 className="size-3" />
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2 className="heading glow-text text-shadow-sm text-4xl font-bold text-white sm:text-5xl">
          {title}
        </h2>
      </Reveal>
      <Reveal delay={0.1} className="mt-4">
        <OrnamentDivider className="text-cyan/60" />
      </Reveal>
      <Reveal delay={0.15}>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {subtitle}
        </p>
      </Reveal>
    </div>
  );
}

function SectionAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-[#030812]/85 via-[#061227]/85 to-[#030812]/95" />
      <div className="absolute -start-48 top-1/4 size-[32rem] rounded-full bg-cyan/10 blur-[120px]" />
      <div className="absolute -end-48 bottom-0 size-[30rem] rounded-full bg-terracotta/10 blur-[130px]" />
      <div className="absolute inset-0 pattern-khatim opacity-[0.08]" />
      <AmbientParticles count={9} className="opacity-50" />
    </div>
  );
}

/** Dark glass section shell shared by the landing sections. */
export function GlassSection({
  children,
  id,
  className = "",
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id={id}
        className={`relative isolate overflow-hidden py-24 ${className}`}
      >
        <SectionAtmosphere />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
          {children}
        </div>
      </section>
    </MotionConfig>
  );
}
