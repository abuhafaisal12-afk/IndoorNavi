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

export async function requireAdmin() {
  const { supabase, claims } = await getVerifiedClaims();

  if (typeof claims?.sub !== "string") {
    redirect("/login?next=%2Fadmin");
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
}
