import { SignupForm } from "@/components/auth/SignupForm";
import { PublicHeroShell } from "@/components/shell/PublicHeroShell";
import { getOptionalShellUser } from "@/lib/auth/session";

type SignupPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const [params, user] = await Promise.all([
    searchParams,
    getOptionalShellUser(),
  ]);
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <PublicHeroShell activeNav="signup" user={user}>
      <main className="mx-auto flex min-h-[calc(100dvh-6rem)] max-w-6xl items-center justify-center px-4 py-10 sm:px-6">
        <section className="fin-glass-panel w-full max-w-md rounded-3xl p-6 sm:p-9">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Create FIN Account
          </h1>
          <p className="mt-2 mb-6 text-sm leading-6 text-slate-200">
            Register using your University of Malaya student or staff email. New
            accounts start with student access; elevated roles are assigned
            separately.
          </p>
          <SignupForm next={next} />
        </section>
      </main>
    </PublicHeroShell>
  );
}
