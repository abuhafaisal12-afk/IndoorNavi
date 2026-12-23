"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUp } from "@/app/(auth)/actions";
import type { AuthFormState } from "@/lib/auth/validation";

const initialState: AuthFormState = {};

export function SignupForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signUp, initialState);
  const [showPassword, setShowPassword] = useState(false);

  const loginHref = next
    ? `/login?next=${encodeURIComponent(next)}`
    : "/login";

  return (
    <form action={formAction} className="space-y-4">
      <input name="next" type="hidden" value={next} />

      {state.message ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <div>
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
          htmlFor="fullName"
        >
          Full name
        </label>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-slate-500"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5" strokeLinecap="round" />
            </svg>
          </span>
          <input
            autoComplete="name"
            className="min-h-12 w-full rounded-xl border border-white/20 bg-white pr-4 pl-11 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/50"
            id="fullName"
            maxLength={100}
            name="fullName"
            placeholder="e.g. ALI BIN ABU"
            required
          />
        </div>
        {state.fieldErrors?.fullName?.[0] ? (
          <p className="mt-1 text-xs font-medium text-rose-300">
            {state.fieldErrors.fullName[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
          htmlFor="email"
        >
          University email
        </label>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-slate-500"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <rect height="14" rx="2" width="18" x="3" y="5" />
              <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <input
            autoComplete="email"
            className="min-h-12 w-full rounded-xl border border-white/20 bg-white pr-4 pl-11 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/50"
            id="email"
            name="email"
            placeholder="matricno@siswa.um.edu.my or name@um.edu.my"
            required
            type="email"
          />
        </div>
        {state.fieldErrors?.email?.[0] ? (
          <p className="mt-1 text-xs font-medium text-rose-300">
            {state.fieldErrors.email[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
          htmlFor="password"
        >
          Password
        </label>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-slate-500"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <circle cx="8" cy="15" r="4" />
              <path d="M11 12l9-9M17 6l3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <input
            autoComplete="new-password"
            className="min-h-12 w-full rounded-xl border border-white/20 bg-white pr-12 pl-11 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/50"
            id="password"
            minLength={8}
            name="password"
            placeholder="At least 8 characters"
            required
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            onClick={() => setShowPassword((prev) => !prev)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-1 text-xs font-medium text-rose-300">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
          htmlFor="confirmPassword"
        >
          Confirm password
        </label>
        <input
          autoComplete="new-password"
          className="min-h-12 w-full rounded-xl border border-white/20 bg-white px-4 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/50"
          id="confirmPassword"
          minLength={8}
          name="confirmPassword"
          placeholder="Re-enter your password"
          required
          type={showPassword ? "text" : "password"}
        />
        {state.fieldErrors?.confirmPassword?.[0] ? (
          <p className="mt-1 text-xs font-medium text-rose-300">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        ) : null}
      </div>

      <button
        className="fin-btn-primary min-h-12 w-full rounded-xl px-4 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Creating account..." : "Sign Up"}
      </button>

      <p className="text-center text-sm text-slate-200">
        Already registered?{" "}
        <Link
          className="font-semibold text-violet-300 underline decoration-violet-300/60 underline-offset-4 hover:text-white"
          href={loginHref}
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
