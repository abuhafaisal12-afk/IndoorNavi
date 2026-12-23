"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FinLogo } from "@/components/branding/FinLogo";
import { LinkPendingIndicator } from "@/components/shell/LinkPendingIndicator";
import type { ShellUser } from "@/lib/auth/session";

type NavItem = {
  href: string;
  label: string;
  match: (pathname: string) => boolean;
};

const primaryNavItems: readonly NavItem[] = [
  {
    href: "/",
    label: "Explore",
    match: (p) => p === "/",
  },
  {
    href: "/search",
    label: "Find a room",
    match: (p) => p === "/search" || p.startsWith("/rooms/"),
  },
  {
    href: "/navigate",
    label: "Indoor map",
    match: (p) => p === "/navigate" || p.startsWith("/navigate/"),
  },
  {
    href: "/bookings",
    label: "Book a room",
    match: (p) => p === "/bookings",
  },
  {
    href: "/bookings/history",
    label: "My bookings",
    match: (p) => p.startsWith("/bookings/history"),
  },
];

const adminNavItems: readonly NavItem[] = [
  {
    href: "/admin",
    label: "Overview",
    match: (p) => p === "/admin",
  },
  {
    href: "/admin/rooms",
    label: "5.1 Rooms",
    match: (p) => p.startsWith("/admin/rooms"),
  },
  {
    href: "/admin/bookings",
    label: "5.3 Bookings & Blocks",
    match: (p) => p.startsWith("/admin/bookings"),
  },
  {
    href: "/admin/utilization",
    label: "5.4 Utilization",
    match: (p) => p.startsWith("/admin/utilization"),
  },
];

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

function getRoleLabel(role: ShellUser["role"]): string {
  if (role === "admin") return "Admin account";
  if (role === "lecturer") return "Lecturer account";
  return "Student account";
}

function DiamondIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 ${active ? "text-violet-300" : "text-violet-400/70"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      viewBox="0 0 16 16"
    >
      <path d="M8 1.75L14.25 8L8 14.25L1.75 8L8 1.75Z" />
      <circle cx="8" cy="8" fill="currentColor" r="1.4" />
    </svg>
  );
}

type SidebarNavClientProps = {
  user: ShellUser | null;
  children: ReactNode;
};

export function SidebarNavClient({ user, children }: SidebarNavClientProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sidebarContent = (
    <div className="fin-sidebar-bg flex h-full flex-col justify-between border-r border-white/10 px-4 py-6">
      <div>
        <div className="border-b border-white/10 pb-5">
          <FinLogo compact href="/" />
        </div>

        <nav aria-label="Main navigation" className="mt-6 space-y-1.5">
          {primaryNavItems.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-11 items-center gap-3 rounded-xl border border-violet-400/35 bg-violet-500/20 px-3.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                    : "flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white active:scale-[0.98]"
                }
                href={item.href}
                key={item.href}
                onClick={() => setDrawerOpen(false)}
              >
                <DiamondIcon active={active} />
                <span>{item.label}</span>
                <LinkPendingIndicator />
              </Link>
            );
          })}
        </nav>

        {user?.isAdmin ? (
          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="px-3.5 text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              Administration
            </p>
            <nav aria-label="Admin navigation" className="mt-2.5 space-y-1">
              {adminNavItems.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "flex min-h-10 items-center gap-3 rounded-xl border border-violet-400/35 bg-violet-500/20 px-3.5 text-sm font-semibold text-white transition active:scale-[0.98]"
                        : "flex min-h-10 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white active:scale-[0.98]"
                    }
                    href={item.href}
                    key={item.href}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <DiamondIcon active={active} />
                    <span>{item.label}</span>
                    <LinkPendingIndicator />
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : null}
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        {user ? (
          <Link
            className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/10"
            href="/account"
            onClick={() => setDrawerOpen(false)}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-xs font-bold text-white shadow-md ring-1 ring-white/25">
              {getInitials(user)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">
                {user.fullName || user.email}
              </span>
              <span className="block truncate text-xs text-slate-300">
                {getRoleLabel(user.role)}
              </span>
            </span>
          </Link>
        ) : (
          <div className="space-y-2 rounded-xl border border-white/15 bg-white/5 p-3">
            <p className="text-xs text-slate-300">
              Browsing as guest. Sign in to book rooms.
            </p>
            <div className="flex gap-2">
              <Link
                className="fin-btn-primary inline-flex min-h-9 flex-1 items-center justify-center rounded-lg px-3 text-xs font-semibold text-white"
                href="/login"
                onClick={() => setDrawerOpen(false)}
              >
                Login
              </Link>
              <Link
                className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/10"
                href="/signup"
                onClick={() => setDrawerOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fin-ambient-bg min-h-dvh text-slate-100 lg:flex">
      {/* Desktop persistent left sidebar */}
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-0 lg:block lg:h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#12101b]/95 px-4 backdrop-blur-md lg:hidden">
        <FinLogo compact href="/" />
        <button
          aria-expanded={drawerOpen}
          aria-label="Open navigation menu"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white"
          onClick={() => setDrawerOpen(true)}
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
            <path
              d="M4 7h16M4 12h16M4 17h16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
        >
          <button
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            type="button"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            <button
              aria-label="Close menu"
              className="absolute top-4 right-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"
              onClick={() => setDrawerOpen(false)}
              type="button"
            >
              ✕
            </button>
            {sidebarContent}
          </div>
        </div>
      ) : null}

      {/* Main dashboard content */}
      <div className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
