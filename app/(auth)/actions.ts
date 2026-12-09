"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  safeRedirectPath,
  signInSchema,
  signUpSchema,
  type AuthFormState,
} from "@/lib/auth/validation";

function getStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function signIn(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = signInSchema.safeParse({
    email: getStringField(formData, "email"),
    password: getStringField(formData, "password"),
    next: getStringField(formData, "next"),
  });

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten().fieldErrors,
      message: "Check the highlighted fields and try again.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: result.data.email,
    password: result.data.password,
  });

  if (error) {
    return { message: "Unable to sign in with those details. Please try again." };
  }

  redirect(safeRedirectPath(result.data.next));
}

export async function signUp(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = signUpSchema.safeParse({
    fullName: getStringField(formData, "fullName"),
    email: getStringField(formData, "email"),
    password: getStringField(formData, "password"),
    confirmPassword: getStringField(formData, "confirmPassword"),
    next: getStringField(formData, "next"),
  });

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten().fieldErrors,
      message: "Check the highlighted fields and try again.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      data: { full_name: result.data.fullName },
    },
  });

  if (error) {
    return {
      message: "Unable to create an account with those details. Please try again.",
    };
  }

  if (!data.user || !data.session) {
    return {
      message:
        "Your account was created, but no active session was returned. Check that email confirmations are disabled in Supabase Auth settings.",
    };
  }

  redirect(safeRedirectPath(result.data.next));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error("Unable to sign out. Please try again.");
  }

  redirect("/");
}
