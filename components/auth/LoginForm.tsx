"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/app/(auth)/actions";
import type { AuthFormState } from "@/lib/auth/validation";

const initialState: AuthFormState = {};

export function LoginForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {state.message ? (
        <p
          aria-live="polite"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="email">
          University email
        </label>
        <input
          autoComplete="email"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="email"
          name="email"
          required
          type="email"
        />
        {state.fieldErrors?.email?.[0] ? (
          <p className="mt-1 text-sm text-rose-700">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="password"
          name="password"
          required
          type="password"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-1 text-sm text-rose-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>
      <button
        className="min-h-12 w-full rounded-lg bg-sky-700 px-4 font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <p className="text-center text-sm text-slate-600">
        New to FIN?{" "}
        <Link className="font-semibold text-sky-800 underline" href="/signup">
          Create an account
        </Link>
      </p>
    </form>
  );
}
