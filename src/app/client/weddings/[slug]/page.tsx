import { notFound, redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import {
  getPublishedMemoriesForWedding,
  getPublicWeddingBySlug,
  listRsvpsForWedding,
} from "@/lib/db/repository";
import { ClientShell } from "@/components/client/ClientShell";
import { ClientHubView } from "@/components/client/ClientHubView";

export const dynamic = "force-dynamic";

export default async function ClientWeddingHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const actor = await getAuthenticatedActor();
  if (!actor) redirect("/client/login");

  const wedding = await getPublicWeddingBySlug(slug, { includeDraftPreview: true });
  if (!wedding) notFound();

  if (!actor.clientWeddingIds.includes(wedding.id)) {
    redirect("/client");
  }

  const [rsvps, { mediaItems }] = await Promise.all([
    listRsvpsForWedding(wedding.id),
    getPublishedMemoriesForWedding({
      weddingId: wedding.id,
      includeUnpublishedForStaffOrClient: true,
    }),
  ]);

  return (
    <ClientShell
      actorName={actor.fullName}
      weddingSlug={wedding.slug}
      coupleTitle={wedding.displayTitle}
    >
      <ClientHubView wedding={wedding} rsvps={rsvps} mediaItems={mediaItems} />
    </ClientShell>
  );
}
