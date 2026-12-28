import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getWeddingById, listRsvpsForWedding } from "@/lib/db/repository";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canViewRsvps } from "@/lib/permissions/rbac";
import { RsvpTable } from "@/components/studio/RsvpTable";

export default async function StudioWeddingRsvpsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const actor = await getAuthenticatedActor();
  if (!actor || !canViewRsvps(actor.staffRole)) {
    return (
      <div className="rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-[#682536]" aria-hidden="true" />
        <h1
          className="mt-3 text-3xl font-medium text-[#682536]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[#6E625B]">
          Guest RSVP records are restricted to Platform Owners and Studio Admins.
        </p>
      </div>
    );
  }

  const wedding = await getWeddingById(id);
  if (!wedding) notFound();

  const rsvps = await listRsvpsForWedding(id);

  return (
    <div className="space-y-6">
      <Link
        href={`/studio/weddings/${id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#682536] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to {wedding.displayTitle}
      </Link>
      <h1
        className="text-4xl font-medium text-[#682536]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        RSVPs — {wedding.displayTitle}
      </h1>
      <RsvpTable weddingId={id} rsvps={rsvps} events={wedding.events} />
    </div>
  );
}
