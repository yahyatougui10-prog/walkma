"use client";

/** Full-viewport live wallpaper: the video is the only background layer, at 100% opacity. */
export function VideoBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <video
        className="size-full object-cover object-center opacity-100"
        src="/videos/blue-star-live-wallpaper.mp4"
        poster="/videos/blue-star-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onCanPlay={(event) => {
          void event.currentTarget.play().catch(() => {});
        }}
      />
    </div>
  );
}
