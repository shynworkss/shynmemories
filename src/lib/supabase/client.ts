"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

let browserClient: SupabaseClient | null = null;

export function createSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient) return browserClient;
  const { url, publishableKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) return null;

  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
