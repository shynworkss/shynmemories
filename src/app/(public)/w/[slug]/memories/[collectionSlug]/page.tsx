import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublishedMemoriesForWedding,
  getPublicWeddingBySlug,
} from "@/lib/db/repository";
import { checkMemoriesAccess } from "@/lib/auth/memories-access";
import { AccessCodeForm } from "@/components/gallery/AccessCodeForm";
import { MemoriesShell } from "@/components/gallery/MemoriesShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Memories Collection",
  robots: { index: false, follow: false },
};

export default async function MemoriesCollectionPage({
  params,
}: {
  params: Promise<{ slug: string; collectionSlug: string }>;
}) {
  const { slug, collectionSlug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding || !wedding.memoriesEnabled) {
    notFound();
  }

  const access = await checkMemoriesAccess(wedding);
  if (!access.authorized) {
    return (
      <AccessCodeForm
        weddingSlug={wedding.slug}
        coupleTitle={wedding.displayTitle}
        isDemo={wedding.isDemo}
        accessMode={wedding.accessMode}
      />
    );
  }

  const { galleries, mediaItems } = await getPublishedMemoriesForWedding({
    weddingId: wedding.id,
    includeUnpublishedForStaffOrClient: access.isStaffOrClient,
    guestSessionId: access.guestSessionId,
  });

  const matching = galleries.find((g) => g.slug === collectionSlug);
  if (!matching) {
    notFound();
  }

  return (
    <MemoriesShell
      wedding={wedding}
      galleries={galleries}
      mediaItems={mediaItems}
      activeCollectionSlug={collectionSlug}
      canDownload={access.canDownload}
    />
  );
}
