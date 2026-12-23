import { signOut } from "@/app/(auth)/actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        className="min-h-11 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
        type="submit"
      >
        Sign out
      </button>
    </form>
  );
}
