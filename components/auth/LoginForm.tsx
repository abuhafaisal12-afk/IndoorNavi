"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn } from "@/app/(auth)/actions";
import type { AuthFormState } from "@/lib/auth/validation";

const initialState: AuthFormState = {};

export function LoginForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const [showPassword, setShowPassword] = useState(false);

  const signupHref = next
    ? `/signup?next=${encodeURIComponent(next)}`
    : "/signup";

  return (
    <form action={formAction} className="space-y-5">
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
          className="mb-2 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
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
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {state.fieldErrors.email[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="mb-2 block text-xs font-semibold tracking-wider text-slate-200 uppercase"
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
            autoComplete="current-password"
            className="min-h-12 w-full rounded-xl border border-white/20 bg-white pr-12 pl-11 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/50"
            id="password"
            name="password"
            placeholder="Enter your password"
            required
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            onClick={() => setShowPassword((prev) => !prev)}
            type="button"
          >
            {showPassword ? (
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                viewBox="0 0 24 24"
              >
                <path d="M3 3l18 18" strokeLinecap="round" />
                <path d="M10.5 10.6a2 2 0 002.9 2.9" strokeLinecap="round" />
                <path
                  d="M9.9 5.1A10.9 10.9 0 0112 5c5 0 9.3 3.1 10.5 7-0.5 1.5-1.4 2.9-2.5 4M6.6 6.6C4.4 8 2.8 10 1.5 12c1.2 3.9 5.5 7 10.5 7 1.6 0 3.1-.3 4.5-1"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                viewBox="0 0 24 24"
              >
                <path
                  d="M1.5 12C2.7 8.1 7 5 12 5s9.3 3.1 10.5 7c-1.2 3.9-5.5 7-10.5 7S2.7 15.9 1.5 12z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>

      <button
        className="fin-btn-primary min-h-12 w-full rounded-xl px-4 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing in..." : "Log in"}
      </button>

      <p className="text-center text-sm text-slate-200">
        Don&apos;t have an account?{" "}
        <Link
          className="font-semibold text-violet-300 underline decoration-violet-300/60 underline-offset-4 hover:text-white"
          href={signupHref}
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
