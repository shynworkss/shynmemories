import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedMemoriesForWedding, getWeddingById } from "@/lib/db/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { MediaManagerClient } from "@/components/studio/MediaManagerClient";

export default async function StudioWeddingMediaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) notFound();

  const { galleries, mediaItems } = await getPublishedMemoriesForWedding({
    weddingId: id,
    includeUnpublishedForStaffOrClient: true,
  });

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
        Media &amp; Galleries — {wedding.displayTitle}
      </h1>
      <MediaManagerClient
        weddingId={id}
        galleries={galleries}
        mediaItems={mediaItems}
        isSupabaseConfigured={isSupabaseAdminConfigured()}
        mode="studio"
      />
    </div>
  );
}
