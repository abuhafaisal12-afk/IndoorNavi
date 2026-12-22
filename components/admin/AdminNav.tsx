"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminNavItems = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/rooms", label: "5.1 Rooms", exact: false },
  { href: "/admin/bookings", label: "5.3 Bookings & Blocks", exact: false },
  { href: "/admin/utilization", label: "5.4 Utilization", exact: false },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              className="text-sm font-bold tracking-wide text-sky-800"
              href="/"
            >
              FIN
            </Link>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span className="text-sm font-semibold text-slate-900">
              5.0 Administration
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link
              className="font-medium text-sky-800 underline"
              href="/search"
            >
              Room search
            </Link>
            <Link
              className="font-medium text-sky-800 underline"
              href="/bookings"
            >
              Bookings
            </Link>
            <Link
              className="font-medium text-sky-800 underline"
              href="/account"
            >
              Account
            </Link>
          </div>
        </div>

        <nav
          aria-label="Admin sections"
          className="mt-4 flex flex-wrap gap-2"
        >
          {adminNavItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white"
                    : "inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                }
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
