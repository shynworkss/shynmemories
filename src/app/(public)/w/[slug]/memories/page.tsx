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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);
  return {
    title: wedding ? `${wedding.displayTitle} — Private Memories` : "Private Memories",
    // Private memories pages must never be indexed
    robots: { index: false, follow: false },
  };
}

export default async function MemoriesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

  return (
    <MemoriesShell
      wedding={wedding}
      galleries={galleries}
      mediaItems={mediaItems}
      canDownload={access.canDownload}
    />
  );
}
