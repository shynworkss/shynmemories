import { notFound, redirect } from "next/navigation";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { getPublicWeddingBySlug } from "@/lib/db/repository";
import { ClientShell } from "@/components/client/ClientShell";
import { ClientSettingsPanel } from "@/components/client/ClientSettingsPanel";

export const dynamic = "force-dynamic";

export default async function ClientWeddingSettingsPage({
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
            Privacy, Downloads &amp; Requests
          </h1>
          <p className="mt-1 text-sm text-[#6E625B]">
            Control who can unlock your digital album, manage guest download permissions,
            or request album prints and invitation updates from SHYN.
          </p>
        </div>
        <ClientSettingsPanel wedding={wedding} />
      </div>
    </ClientShell>
  );
}
