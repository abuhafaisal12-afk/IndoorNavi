"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CampusBackdrop } from "@/components/branding/CampusBackdrop";
import { FinLogo } from "@/components/branding/FinLogo";
import { LinkPendingIndicator } from "@/components/shell/LinkPendingIndicator";
import type { ShellUser } from "@/lib/auth/session";

type PublicHeroShellProps = {
  user: ShellUser | null;
  activeNav: "explore" | "login" | "signup";
  children: ReactNode;
  afterHero?: ReactNode;
};

function getInitials(user: ShellUser): string {
  const source = user.fullName?.trim() || user.email.split("@")[0] || "UM";
  const parts = source.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0];
  const second = parts[1]?.[0];
  if (first && second) {
    return `${first}${second}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function PublicHeroShell({
  user,
  activeNav,
  children,
  afterHero,
}: PublicHeroShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#0c0a14] text-slate-100">
      <div className="relative overflow-hidden">
        <CampusBackdrop />

        <header className="relative z-30 mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
          <div className="fin-glass-pill flex items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-6">
            <FinLogo href="/" />

            <nav
              aria-label="Primary"
              className="hidden items-center gap-1.5 md:flex"
            >
              <Link
                className={
                  activeNav === "explore"
                    ? "inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-violet-900 shadow-sm transition active:scale-[0.98]"
                    : "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white active:scale-[0.98]"
                }
                href="/"
              >
                <span>Explore</span>
                <LinkPendingIndicator className="" />
              </Link>
              <Link
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white active:scale-[0.98]"
                href="/search"
              >
                <span>Find a room</span>
                <LinkPendingIndicator className="" />
              </Link>
              <Link
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white active:scale-[0.98]"
                href="/bookings"
              >
                <span>Bookings</span>
                <LinkPendingIndicator className="" />
              </Link>
              <Link
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white active:scale-[0.98]"
                href="/navigate"
              >
                <span>Interactive Map</span>
                <LinkPendingIndicator className="" />
              </Link>
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              {user ? (
                <>
                  {user.isAdmin ? (
                    <Link
                      className="rounded-full border border-violet-300/40 bg-violet-600/35 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-violet-600/55"
                      href="/admin"
                    >
                      Admin
                    </Link>
                  ) : null}
                  <Link
                    className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
                    href="/bookings/history"
                  >
                    My bookings
                  </Link>
                  <Link
                    aria-label="Your account"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-xs font-bold text-white shadow-md ring-1 ring-white/30 transition hover:brightness-110"
                    href="/account"
                    title={user.fullName ?? user.email}
                  >
                    {getInitials(user)}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className={
                      activeNav === "login"
                        ? "fin-btn-primary rounded-full px-5 py-1.5 text-sm font-semibold text-white"
                        : "rounded-full border border-white/35 bg-white/10 px-5 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
                    }
                    href="/login"
                  >
                    Login
                  </Link>
                  <Link
                    className={
                      activeNav === "signup"
                        ? "fin-btn-primary rounded-full px-5 py-1.5 text-sm font-semibold text-white"
                        : "rounded-full border border-white/35 bg-white/10 px-5 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
                    }
                    href="/signup"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            <button
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white md:hidden"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </button>
          </div>

          {mobileMenuOpen ? (
            <div className="fin-glass-panel mt-3 rounded-2xl p-4 md:hidden">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
                <Link
                  className="min-h-11 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Explore
                </Link>
                <Link
                  className="min-h-11 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  href="/search"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Find a room
                </Link>
                <Link
                  className="min-h-11 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  href="/bookings"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Bookings
                </Link>
                <Link
                  className="min-h-11 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  href="/navigate"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Interactive Map
                </Link>
              </nav>

              <div className="mt-3 flex flex-wrap gap-2 border-t border-white/15 pt-3">
                {user ? (
                  <>
                    <Link
                      className="min-h-11 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-center text-sm font-semibold text-white"
                      href="/bookings/history"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      My bookings
                    </Link>
                    <Link
                      className="fin-btn-primary min-h-11 flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold text-white"
                      href={user.isAdmin ? "/admin" : "/account"}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {user.isAdmin ? "Admin panel" : "Account"}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      className="min-h-11 flex-1 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-center text-sm font-semibold text-white"
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      className="fin-btn-primary min-h-11 flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold text-white"
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </header>

        <div className="relative z-20">{children}</div>
      </div>

      {afterHero}
    </div>
  );
}
