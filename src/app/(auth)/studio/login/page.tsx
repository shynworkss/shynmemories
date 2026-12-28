import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { LoginCard } from "@/components/studio/LoginCard";

export default function StudioLoginPage() {
  return <LoginCard portal="studio" isSupabaseConfigured={isSupabaseAdminConfigured()} />;
}
