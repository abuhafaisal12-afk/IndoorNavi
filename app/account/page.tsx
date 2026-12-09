import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { requireUser } from "@/lib/auth/session";

export default async function AccountPage() {
  const claims = await requireUser();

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
        <div className="mt-6">
          <SignOutButton />
        </div>
      </section>
    </main>
  );
}
