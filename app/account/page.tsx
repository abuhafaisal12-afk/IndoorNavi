import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser, requireUser } from "@/lib/auth/session";

export default async function AccountPage() {
  const claims = await requireUser("/account");
  const user = await getOptionalShellUser();

  const displayName = user?.fullName || (typeof claims.email === "string" ? claims.email : "UM User");
  const email = user?.email || (typeof claims.email === "string" ? claims.email : "");
  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "lecturer"
        ? "Lecturer"
        : "Student";

  return (
    <AppSidebarShell user={user}>
      <div className="max-w-3xl space-y-6">
        <header>
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
            Account
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Your profile
          </h1>
        </header>

        <section className="rounded-3xl border border-white/12 bg-[#171422]/90 p-6 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-lg font-bold text-white shadow-lg ring-1 ring-white/25">
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{displayName}</h2>
              <p className="text-sm text-slate-300">{email}</p>
              <span className="mt-1.5 inline-flex rounded-full border border-violet-400/35 bg-violet-500/20 px-2.5 py-0.5 text-xs font-semibold text-violet-200">
                {roleLabel}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
            <Link
              className="fin-btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white"
              href="/bookings"
            >
              Book a room
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10"
              href="/bookings/history"
            >
              My bookings
            </Link>
            {user?.isAdmin ? (
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/20 px-4 text-sm font-semibold text-violet-100 hover:bg-violet-500/30"
                href="/admin"
              >
                Admin overview
              </Link>
            ) : null}
            <SignOutButton />
          </div>
        </section>
      </div>
    </AppSidebarShell>
  );
}
