import { notFound, redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { getPublishedMemoriesForWedding, getPublicWeddingBySlug } from "@/lib/db/repository";
import { ClientShell } from "@/components/client/ClientShell";
import { ClientApprovalClient } from "@/components/client/ClientApprovalClient";

export const dynamic = "force-dynamic";

export default async function ClientGalleryApprovalPage({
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

  const { galleries, mediaItems } = await getPublishedMemoriesForWedding({
    weddingId: wedding.id,
    includeUnpublishedForStaffOrClient: true,
  });

  const reviewableItems = mediaItems.filter(
    (m) =>
      m.approvalStatus === "review" ||
      m.approvalStatus === "approved" ||
      m.approvalStatus === "published"
  );

  return (
    <ClientShell
      actorName={actor.fullName}
      weddingSlug={wedding.slug}
      coupleTitle={wedding.displayTitle}
    >
      <div className="space-y-6">
        <div>
          <h1
            className="text-4xl font-normal text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Photo &amp; Video Approval
          </h1>
          <p className="mt-1 text-sm text-[#6E625B]">
            Inspect photographs and videos curated by SHYN, approve your favourites, or
            exclude anything you&apos;d rather keep private before publication.
          </p>
        </div>

        <ClientApprovalClient
          weddingId={wedding.id}
          galleries={galleries}
          mediaItems={reviewableItems}
        />
      </div>
    </ClientShell>
  );
}
