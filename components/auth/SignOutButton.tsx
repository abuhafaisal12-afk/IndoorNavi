import { signOut } from "@/app/(auth)/actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        className="min-h-11 rounded-lg border border-slate-300 px-4 font-medium hover:bg-slate-100"
        type="submit"
      >
        Sign out
      </button>
    </form>
  );
}
