import type { Metadata } from "next";
import { Inter, Playfair_Display, Amiri } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { VideoBackground } from "@/components/layout/video-background";
import { VoiceLauncher } from "@/components/voice/voice-launcher";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "WalkMa — Discover Morocco, one step at a time",
  description:
    "Cinematic walking tours through eight Moroccan cities with real road-based routes, multilingual audio guides, and a voice AI travel companion for Marrakech, Fes, Chefchaouen, Casablanca, Rabat, Essaouira, Tangier and Agadir.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${amiri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <VideoBackground />
        <Providers>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
          <VoiceLauncher />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
