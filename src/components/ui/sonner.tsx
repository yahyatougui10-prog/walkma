"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      offset={96}
      mobileOffset={96}
      style={{ zIndex: 60 }}
      toastOptions={{
        style: {
          background: "rgba(5, 14, 28, 0.86)",
          color: "#EAF3FF",
          border: "1px solid rgba(56, 189, 248, 0.28)",
          boxShadow: "0 18px 45px -20px rgba(0,0,0,0.9)",
          backdropFilter: "blur(20px)",
        },
      }}
    />
  );
}
