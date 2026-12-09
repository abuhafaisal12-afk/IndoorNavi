import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <section className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-slate-950">Access not permitted</h1>
        <p className="mt-3 text-slate-600">
          Your account does not have permission to view this page.
        </p>
        <Link className="mt-6 inline-block font-semibold text-sky-800 underline" href="/">
          Return to FIN
        </Link>
      </section>
    </main>
  );
}
