"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "@/app/(auth)/actions";
import type { AuthFormState } from "@/lib/auth/validation";

const initialState: AuthFormState = {};

export function SignupForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signUp, initialState);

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
        <label className="mb-2 block text-sm font-medium" htmlFor="fullName">
          Full name
        </label>
        <input
          autoComplete="name"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="fullName"
          maxLength={100}
          name="fullName"
          required
        />
        {state.fieldErrors?.fullName?.[0] ? (
          <p className="mt-1 text-sm text-rose-700">{state.fieldErrors.fullName[0]}</p>
        ) : null}
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="email">
          University email
        </label>
        <input
          autoComplete="email"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="email"
          name="email"
          placeholder="matricno@siswa.um.edu.my or name@um.edu.my"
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
          autoComplete="new-password"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="password"
          minLength={8}
          name="password"
          required
          type="password"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-1 text-sm text-rose-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="confirmPassword">
          Confirm password
        </label>
        <input
          autoComplete="new-password"
          className="min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="confirmPassword"
          minLength={8}
          name="confirmPassword"
          required
          type="password"
        />
        {state.fieldErrors?.confirmPassword?.[0] ? (
          <p className="mt-1 text-sm text-rose-700">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        ) : null}
      </div>
      <button
        className="min-h-12 w-full rounded-lg bg-sky-700 px-4 font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-600">
        Already registered?{" "}
        <Link className="font-semibold text-sky-800 underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
