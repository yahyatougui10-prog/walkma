export default function Loading() {
  return (
    <div
      aria-busy
      className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-20"
    >
      <div className="glass-panel glow-border relative flex size-20 items-center justify-center rounded-3xl" aria-hidden>
        <span className="voice-ring absolute inset-2 rounded-2xl border border-cyan/40" />
        <span className="relative size-7 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
      </div>
      <p className="heading text-2xl font-bold text-white">
        WalkMa
        <span className="font-arabic ms-2 text-terracotta" dir="rtl">
          المغرب خطوة بخطوة
        </span>
      </p>
      <span className="text-sm text-muted-foreground">Loading…</span>
    </div>
  );
}
