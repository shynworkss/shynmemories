import { redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canCreateWedding } from "@/lib/permissions/rbac";
import { WeddingWizard } from "@/components/studio/WeddingWizard";

export default async function NewWeddingPage() {
  const actor = await getAuthenticatedActor();
  if (!actor || !canCreateWedding(actor.staffRole)) {
    redirect("/studio");
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1
          className="text-4xl font-medium text-[#682536]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Create New Wedding Website
        </h1>
        <p className="mt-1 text-sm text-[#6E625B]">
          Launch a personalised invitation from the SHYN Watercolor Invitation template.
        </p>
      </div>
      <WeddingWizard />
    </div>
  );
}
