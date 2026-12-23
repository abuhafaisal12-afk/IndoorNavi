"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkPendingIndicator } from "@/components/shell/LinkPendingIndicator";

const adminNavItems = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/rooms", label: "5.1 Rooms", exact: false },
  { href: "/admin/bookings", label: "5.3 Bookings & Blocks", exact: false },
  { href: "/admin/utilization", label: "5.4 Utilization", exact: false },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin sections"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#151221]/80 p-2"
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
                ? "fin-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition active:scale-[0.98] sm:text-sm"
                : "inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-[0.98] sm:text-sm"
            }
            href={item.href}
            key={item.href}
          >
            <span>{item.label}</span>
            <LinkPendingIndicator className="" />
          </Link>
        );
      })}
    </nav>
  );
}
