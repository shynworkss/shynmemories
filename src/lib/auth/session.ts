import { cookies } from "next/headers";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import type { StaffRole } from "@/types/wedding";
import { DEMO_ORG_ID, DEMO_WEDDING_ID } from "@/lib/db/demo-data";

export interface AuthenticatedActor {
  userId: string;
  email: string;
  fullName: string;
  staffRole: StaffRole | null;
  organisationId: string | null;
  clientWeddingIds: string[];
  isDemoPreviewSession: boolean;
}

export const DEMO_STUDIO_COOKIE = "shyn_demo_studio_role";
export const DEMO_CLIENT_COOKIE = "shyn_demo_client_wedding";

/**
 * Resolves the authenticated SHYN staff member or couple/client user.
 * When Supabase is configured, derives identity strictly from Supabase Auth + DB memberships.
 * When Supabase is NOT configured yet, supports an explicit local demo session cookie
 * (marked isDemoPreviewSession = true) so SHYN can evaluate studio & client workflows locally.
 */
export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const admin = createSupabaseAdminClient();
    if (!admin) return null;

    const [{ data: membership }, { data: clientRows }, { data: profile }] =
      await Promise.all([
        admin
          .from("organisation_members")
          .select("organisation_id, role, status")
          .eq("user_id", user.id)
          .eq("status", "active")
          .limit(1)
          .maybeSingle(),
        admin
          .from("wedding_clients")
          .select("wedding_id")
          .eq("user_id", user.id),
        admin
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle(),
      ]);

    return {
      userId: user.id,
      email: user.email || "",
      fullName: profile?.full_name || user.email || "SHYN Member",
      staffRole: (membership?.role as StaffRole) ?? null,
      organisationId: membership?.organisation_id ?? null,
      clientWeddingIds: (clientRows || []).map((r) => r.wedding_id as string),
      isDemoPreviewSession: false,
    };
  }

  // Local demo fallback when Supabase credentials are not yet configured
  const cookieStore = await cookies();
  const demoRole = cookieStore.get(DEMO_STUDIO_COOKIE)?.value as StaffRole | undefined;
  const demoClientSlug = cookieStore.get(DEMO_CLIENT_COOKIE)?.value;

  if (
    demoRole === "platform_owner" ||
    demoRole === "studio_admin" ||
    demoRole === "media_manager"
  ) {
    return {
      userId: `demo-${demoRole}`,
      email: `${demoRole}@shyn.in`,
      fullName:
        demoRole === "platform_owner"
          ? "SHYN Platform Owner (Demo)"
          : demoRole === "studio_admin"
            ? "SHYN Studio Admin (Demo)"
            : "SHYN Media Manager (Demo)",
      staffRole: demoRole,
      organisationId: DEMO_ORG_ID,
      clientWeddingIds: [],
      isDemoPreviewSession: true,
    };
  }

  if (demoClientSlug) {
    return {
      userId: "demo-couple-riya-sanu",
      email: "riya.sanu.demo@example.com",
      fullName: "Riya & Sanu (Demo Client)",
      staffRole: null,
      organisationId: null,
      clientWeddingIds: [DEMO_WEDDING_ID],
      isDemoPreviewSession: true,
    };
  }

  return null;
}
