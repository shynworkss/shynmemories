import Link from "next/link";
import { PlusCircle, ArrowRight, Eye } from "lucide-react";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { listWeddingsForAdmin } from "@/lib/db/repository";
import { canCreateWedding } from "@/lib/permissions/rbac";

export default async function StudioWeddingsListPage() {
  const actor = await getAuthenticatedActor();
  const weddings = await listWeddingsForAdmin(actor?.organisationId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1
          className="text-4xl font-medium text-[#682536]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          All Wedding Projects
        </h1>
        {actor && canCreateWedding(actor.staffRole) ? (
          <Link
            href="/studio/weddings/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Wedding
          </Link>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {weddings.map((w) => (
          <article
            key={w.id}
            className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#F8F0E7] px-3 py-0.5 text-xs font-medium uppercase text-[#682536]">
                {w.status} {w.isDemo ? "• Demo" : ""}
              </span>
              <span className="text-xs text-[#81746C]">/w/{w.slug}</span>
            </div>
            <h2
              className="mt-3 text-3xl font-medium text-[#342522]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {w.displayTitle}
            </h2>
            <p className="mt-1 text-xs text-[#6E625B]">
              Theme: {w.themeKey.replace("_", " ")} • Access: {w.accessMode}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={`/studio/weddings/${w.id}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#682536] px-4 text-xs font-medium text-[#FFF9F2]"
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/w/${w.slug}?preview=1`}
                target="_blank"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#342522]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Preview
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
