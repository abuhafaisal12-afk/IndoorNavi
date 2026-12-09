import Link from "next/link";
import { SignupForm } from "@/components/auth/SignupForm";

type SignupPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <Link className="text-sm font-semibold text-sky-800" href="/">
          FIN
        </Link>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          Create your account
        </h1>
        <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">
          Registration is for current students and University of Malaya staff.
          New accounts start with student access; elevated roles are assigned
          separately.
        </p>
        <SignupForm next={next} />
      </section>
    </main>
  );
}
