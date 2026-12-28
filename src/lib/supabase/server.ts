import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabasePublicConfig, getSupabaseServiceRoleKey } from "./config";

export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const { url, publishableKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is ignored;
          // middleware or route handlers handle session refresh.
        }
      },
    },
  });
}

/**
 * Server-only privileged client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import this module into Client Components.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  const { url, isConfigured } = getSupabasePublicConfig();
  const serviceRoleKey = getSupabaseServiceRoleKey();
  if (!isConfigured || !serviceRoleKey) return null;

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
