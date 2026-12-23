import Link from "next/link";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser } from "@/lib/auth/session";

export default async function ForbiddenPage() {
  const user = await getOptionalShellUser();

  return (
    <AppSidebarShell user={user}>
      <div className="flex min-h-[60vh] items-center justify-center">
        <section className="max-w-md rounded-3xl border border-white/12 bg-[#171422]/90 p-8 text-center shadow-xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-rose-300 uppercase">
            403 · Restricted
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">
            Access not permitted
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Your account does not have permission to view this page.
          </p>
          <Link
            className="fin-btn-primary mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
            href="/"
          >
            Return to FIN
          </Link>
        </section>
      </div>
    </AppSidebarShell>
  );
}
