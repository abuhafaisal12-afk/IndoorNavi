import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function getVerifiedClaims() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    throw new Error("Unable to verify your session.");
  }

  return { supabase, claims: data?.claims };
}

export async function requireUser(nextPath = "/account") {
  const { claims } = await getVerifiedClaims();

  if (typeof claims?.sub !== "string") {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return claims;
}

export async function requireAdmin(nextPath = "/admin") {
  const { supabase, claims } = await getVerifiedClaims();

  if (typeof claims?.sub !== "string") {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", claims.sub)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to verify administrator access.");
  }

  if (data?.role !== "admin") {
    redirect("/forbidden");
  }

  return claims;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const { supabase, claims } = await getVerifiedClaims();

  if (typeof claims?.sub !== "string") {
    return false;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", claims.sub)
    .maybeSingle();

  if (error) {
    return false;
  }

  return data?.role === "admin";
}

export type ShellUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: "student" | "lecturer" | "admin";
  isAdmin: boolean;
};

export async function getOptionalShellUser(): Promise<ShellUser | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || typeof data?.claims?.sub !== "string") {
      return null;
    }

    const userId = data.claims.sub;
    const email =
      typeof data.claims.email === "string" ? data.claims.email : "";

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name,role")
      .eq("id", userId)
      .maybeSingle();

    const rawRole = profile?.role;
    const role: ShellUser["role"] =
      rawRole === "admin" || rawRole === "lecturer" ? rawRole : "student";

    return {
      id: userId,
      email,
      fullName: profile?.full_name ?? null,
      role,
      isAdmin: role === "admin",
    };
  } catch {
    return null;
  }
}
