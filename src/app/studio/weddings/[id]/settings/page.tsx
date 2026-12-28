import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getWeddingById } from "@/lib/db/repository";
import { WeddingSettingsPanel } from "@/components/studio/WeddingSettingsPanel";

export default async function StudioWeddingSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) notFound();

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
        Settings &amp; Publishing — {wedding.displayTitle}
      </h1>
      <WeddingSettingsPanel wedding={wedding} />
    </div>
  );
}
