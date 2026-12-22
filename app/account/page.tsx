import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { isCurrentUserAdmin, requireUser } from "@/lib/auth/session";

export default async function AccountPage() {
  const claims = await requireUser();
  const isAdmin = await isCurrentUserAdmin();

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 py-10">
      <Link className="text-sm font-semibold text-sky-800" href="/">
        FIN
      </Link>
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-950">Your account</h1>
        <p className="mt-3 text-slate-700">
          Signed in as <span className="font-medium">{claims.email}</span>
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
            href="/bookings"
          >
            Book a room
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            href="/bookings/history"
          >
            Booking history
          </Link>
          {isAdmin ? (
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-sky-300 bg-sky-50 px-4 text-sm font-semibold text-sky-900 hover:bg-sky-100"
              href="/admin"
            >
              Admin panel
            </Link>
          ) : null}
          <SignOutButton />
        </div>
      </section>
    </main>
  );
}
