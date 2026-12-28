import { redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { getWeddingById } from "@/lib/db/repository";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";

export const dynamic = "force-dynamic";

export default async function ClientPortalPage() {
  const actor = await getAuthenticatedActor();
  if (!actor || actor.clientWeddingIds.length === 0) {
    redirect("/client/login");
  }

  const primaryWedding = await getWeddingById(actor.clientWeddingIds[0]);
  if (primaryWedding) {
    redirect(`/client/weddings/${primaryWedding.slug}`);
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center shyn-paper-surface px-4 text-center">
      <ShynWordmark href="/" />
      <h1
        className="mt-6 text-4xl font-normal text-[#342522]"
        style={{ fontFamily: "var(--font-script)" }}
      >
        Your Wedding Suite is Being Prepared
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#6E625B]">
        No wedding project is linked to this account yet. Please contact your SHYN
        Bengaluru producer to connect your wedding invitation.
      </p>
    </div>
  );
}
