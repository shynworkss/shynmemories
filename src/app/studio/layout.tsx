import { redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { StudioShell } from "@/components/studio/StudioShell";

export const dynamic = "force-dynamic";

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getAuthenticatedActor();
  if (!actor || !actor.staffRole) {
    redirect("/studio/login");
  }

  return (
    <StudioShell
      actorName={actor.fullName}
      staffRole={actor.staffRole}
      isSupabaseConfigured={isSupabaseAdminConfigured()}
    >
      {children}
    </StudioShell>
  );
}
