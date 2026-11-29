"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  LogInIcon,
  LogOutIcon,
  MapIcon,
  MenuIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { MoorishArchIcon } from "@/components/ornaments";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/language-selector";
import { SearchDialog } from "@/components/layout/search-dialog";

export function SiteHeader() {
  const { t } = useLanguage();
  const { user, signOut, ready } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const lastScrollY = React.useRef(0);
  const hiddenRef = React.useRef(false);
  const userScrolling = React.useRef(false);

  React.useEffect(() => {
    const armUserScroll = () => {
      userScrolling.current = true;
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (!userScrolling.current) {
        lastScrollY.current = y;
        if (hiddenRef.current && y < 80) {
          hiddenRef.current = false;
          setHidden(false);
        }
        return;
      }

      const delta = y - lastScrollY.current;
      if (Math.abs(delta) < 6) return;

      if (y < 80) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
      } else if (delta > 0 && !hiddenRef.current) {
        hiddenRef.current = true;
        setHidden(true);
        setMenuOpen(false);
      } else if (delta < 0 && hiddenRef.current) {
        hiddenRef.current = false;
        setHidden(false);
      }

      lastScrollY.current = y;
    };

    lastScrollY.current = window.scrollY;
    window.addEventListener("wheel", armUserScroll, { passive: true });
    window.addEventListener("touchstart", armUserScroll, { passive: true });
    window.addEventListener("keydown", armUserScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", armUserScroll);
      window.removeEventListener("touchstart", armUserScroll);
      window.removeEventListener("keydown", armUserScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  React.useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      const menu = document.getElementById("walkma-mobile-menu");
      const toggle = document.querySelector(
        '[aria-controls="walkma-mobile-menu"]',
      );
      if (
        menu?.contains(target) ||
        (toggle instanceof Node && toggle.contains(target))
      ) {
        return;
      }
      setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const links = [
    { href: "/", label: t("nav.home"), Icon: HomeIcon },
    { href: "/explore", label: t("nav.explore"), Icon: MapIcon },
    { href: "/profile", label: t("nav.profile"), Icon: UserIcon },
  ];

  const navIconClass =
    "nav-icon inline-flex size-9 rounded-full border-transparent bg-transparent text-[color:var(--text-secondary)] hover:bg-white/5 hover:text-white";

  const navLink = ({ href, label, Icon }: (typeof links)[number]) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        data-active={active ? "true" : undefined}
        className="nav-item"
        onClick={() => setMenuOpen(false)}
      >
        <Icon />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <header
      className={`navbar fixed inset-x-0 top-0 z-50 ${hidden ? "navbar-hidden" : ""}`}
    >
      <div className="navbar-inner mx-auto w-full max-w-6xl px-3 sm:px-6">
        <Link
          href="/"
          aria-label="WalkMa home"
          className="nav-brand group flex shrink-0 items-center gap-2"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex size-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-cyan transition-transform group-hover:-translate-y-0.5">
            <MoorishArchIcon className="size-4.5" />
          </span>
          <span className="heading text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Walk<span className="text-cyan">Ma</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {links.map(navLink)}
        </nav>

        <div className="nav-actions flex items-center gap-2">
          <div className="hidden md:block">
            <SearchDialog />
          </div>
          <div className="hidden md:block">
            <LanguageSelector compact />
          </div>
          {ready && user ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                signOut();
                setMenuOpen(false);
              }}
              aria-label={t("nav.signOut")}
              className={`${navIconClass} hidden md:inline-flex`}
            >
              <LogOutIcon />
            </Button>
          ) : (
            <Button asChild className={`${navIconClass} hidden md:inline-flex`}>
              <Link href="/auth" aria-label={t("nav.signIn")}>
                <LogInIcon />
              </Link>
            </Button>
          )}

          <div className="md:hidden">
            <SearchDialog enableHotkey={false} />
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="walkma-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${navIconClass} md:hidden`}
          >
            {menuOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="walkma-mobile-menu"
          className="glass-strong absolute end-3 top-full z-50 mt-1 w-56 rounded-2xl border border-white/12 p-2 md:hidden"
        >
          <div className="flex flex-col gap-1">{links.map(navLink)}</div>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
            <LanguageSelector compact />
            {ready && user ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMenuOpen(false);
                }}
                aria-label={t("nav.signOut")}
                className={navIconClass}
              >
                <LogOutIcon />
              </button>
            ) : (
              <Link
                href="/auth"
                aria-label={t("nav.signIn")}
                className={navIconClass}
                onClick={() => setMenuOpen(false)}
              >
                <LogInIcon />
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
