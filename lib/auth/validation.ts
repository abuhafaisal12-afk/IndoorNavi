import { z } from "zod";

const universityEmailDomains = new Set(["siswa.um.edu.my", "um.edu.my"]);

export function isUniversityEmail(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const atIndex = normalizedEmail.lastIndexOf("@");

  return (
    atIndex > 0 &&
    normalizedEmail.indexOf("@") === atIndex &&
    universityEmailDomains.has(normalizedEmail.slice(atIndex + 1))
  );
}

export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/account",
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return fallback;
  }

  const redirectUrl = new URL(value, "https://indoornavi.invalid");

  return redirectUrl.origin === "https://indoornavi.invalid"
    ? `${redirectUrl.pathname}${redirectUrl.search}${redirectUrl.hash}`
    : fallback;
}

const emailSchema = z
  .email("Enter a valid university email address.")
  .trim()
  .toLowerCase()
  .refine(isUniversityEmail, {
    message: "Use your @siswa.um.edu.my or @um.edu.my address.",
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your name.")
      .max(100, "Your name must be 100 characters or fewer."),
    email: emailSchema,
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
    next: z.string().optional(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type AuthFormState = {
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
};
