"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { FootprintsIcon, LogInIcon, UserPlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

export function AuthClient() {
  const { t } = useLanguage();
  const { signIn, signUp, user, signOut } = useAuth();
  const router = useRouter();

  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk || password.length < 6) {
      setError(t("auth.error"));
      return;
    }
    try {
      if (mode === "signin") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch {
      setError(t("auth.storageError"));
      return;
    }
    toast.success(
      `${mode === "signin" ? t("auth.signIn") : t("auth.signUp")} ✔`,
    );
    router.push("/profile");
  };

  if (user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <div className="glass-panel flex flex-col items-center gap-4 rounded-3xl px-10 py-10">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-cyan/15 text-cyan glow-border">
            <FootprintsIcon className="size-8" />
          </span>
          <h1 className="heading text-3xl font-bold text-foreground glow-text">
            {user.name}
          </h1>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => signOut()}
              className="rounded-full border-white/15 bg-white/5 text-foreground hover:bg-white/10 hover:text-foreground"
            >
              {t("nav.signOut")}
            </Button>
            <Button
              asChild
              className="rounded-full bg-gradient-to-r from-cyan to-blue-600 text-white shadow-lg shadow-cyan/25 hover:opacity-90"
            >
              <Link href="/profile">{t("nav.profile")}</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-strong w-full max-w-md overflow-hidden rounded-3xl"
      >
        <div className="h-1 w-full bg-gradient-to-r from-cyan via-terracotta to-gold" />
        <div className="p-8">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan to-blue-600 text-white shadow-xl shadow-cyan/30">
              <FootprintsIcon className="size-8" />
            </span>
            <h1 className="heading text-3xl font-bold text-foreground glow-text">
              {t("auth.title")}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t("auth.subtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-foreground">
                {t("auth.email")}
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="wanderer@example.com"
                aria-invalid={Boolean(error)}
                className="h-11 rounded-xl border-white/15 bg-white/5 px-4 text-foreground placeholder:text-muted-foreground/60 focus-visible:border-cyan/60 focus-visible:ring-cyan/25"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-foreground">
                {t("auth.password")}
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                aria-invalid={Boolean(error)}
                className="h-11 rounded-xl border-white/15 bg-white/5 px-4 text-foreground placeholder:text-muted-foreground/60 focus-visible:border-cyan/60 focus-visible:ring-cyan/25"
                required
                minLength={6}
              />
            </div>

            {error && (
              <p className="glass-chip rounded-xl px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="h-11 rounded-full bg-gradient-to-r from-cyan to-blue-600 text-white shadow-lg shadow-cyan/25 hover:opacity-90"
            >
              {mode === "signin" ? (
                <LogInIcon data-icon="inline-start" className="size-4" />
              ) : (
                <UserPlusIcon data-icon="inline-start" className="size-4" />
              )}
              {mode === "signin" ? t("auth.signIn") : t("auth.signUp")}
            </Button>

            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="text-sm font-medium text-cyan underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {mode === "signin"
                ? t("auth.modeSwitch")
                : t("auth.signInInstead")}
            </button>
          </form>

          <p className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-muted-foreground">
            {t("auth.mockNotice")}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
