import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export interface Account {
  id: string;
  email: string;
  isAdmin: boolean;
}

/** Who is signed in, with the role from their profile. null when signed out. */
export async function loadAccount(): Promise<Account | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
    .maybeSingle();
  if (error) throw error;

  return {
    id: session.user.id,
    email: session.user.email ?? "",
    isAdmin: profile?.role === "admin",
  };
}

export const accountQuery = queryOptions({
  queryKey: ["account"],
  queryFn: loadAccount,
  staleTime: 30_000,
});

/** A path inside this site, never a link somewhere else. */
export function safePath(value: unknown): string | undefined {
  return typeof value === "string" && /^\/(?![/\\])/.test(value) ? value : undefined;
}
