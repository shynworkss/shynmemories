import Link from "next/link";
import { PlusCircle, ArrowRight, Eye, ShieldAlert } from "lucide-react";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { listAuditLogs, listWeddingsForAdmin } from "@/lib/db/repository";
import { canCreateWedding } from "@/lib/permissions/rbac";

export default async function StudioDashboardPage() {
  const actor = await getAuthenticatedActor();
  const weddings = await listWeddingsForAdmin(actor?.organisationId);
  const auditLogs = await listAuditLogs(actor?.organisationId);

  const publishedCount = weddings.filter((w) => w.status === "published").length;
  const draftCount = weddings.filter((w) => w.status === "draft").length;
  const totalStorageMb = Math.round(
    weddings.reduce((sum, w) => sum + w.hosting.storageUsedBytes, 0) / (1024 * 1024)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className="text-4xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            SHYN Studio Overview
          </h1>
          <p className="mt-1 text-sm text-[#6E625B]">
            Create, personalise, and manage couple wedding websites and private digital memories.
          </p>
        </div>

        {actor && canCreateWedding(actor.staffRole) ? (
          <Link
            href="/studio/weddings/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Wedding Website
          </Link>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Total Projects</p>
          <p className="tabular-nums mt-2 text-3xl font-medium text-[#682536]">
            {weddings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Published Sites</p>
          <p className="tabular-nums mt-2 text-3xl font-medium text-[#5E7354]">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Draft Websites</p>
          <p className="tabular-nums mt-2 text-3xl font-medium text-[#B4935A]">
            {draftCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Storage Estimate</p>
          <p className="tabular-nums mt-2 text-3xl font-medium text-[#342522]">
            {totalStorageMb} MB
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            className="text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Wedding Projects
          </h2>
          <Link href="/studio/weddings" className="text-xs font-medium text-[#682536] hover:underline">
            View all
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {weddings.map((w) => (
            <article
              key={w.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F8F0E7] px-3 py-0.5 text-xs font-medium uppercase tracking-wider text-[#682536]">
                    {w.status} {w.isDemo ? "• Demo" : ""}
                  </span>
                  <span className="text-xs text-[#81746C]">/{w.slug}</span>
                </div>
                <h3
                  className="mt-3 text-2xl font-medium text-[#342522]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {w.displayTitle}
                </h3>
                <p className="mt-1 text-xs text-[#6E625B]">
                  {w.events.length} celebration(s) • {w.venues[0]?.name || "Venue pending"}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/studio/weddings/${w.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#682536] px-4 text-xs font-medium text-[#FFF9F2]"
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/w/${w.slug}?preview=1`}
                  target="_blank"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#342522]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview Site
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5">
        <div className="flex items-center justify-between">
          <h2
            className="text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Recent Activity
          </h2>
          <Link href="/studio/audit-log" className="text-xs font-medium text-[#682536] hover:underline">
            Full audit log
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-[#E7D9C9] text-xs">
          {auditLogs.slice(0, 5).map((log) => (
            <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="inline-flex items-center gap-2 font-medium text-[#342522]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                {log.action}
              </span>
              <span className="text-[#6E625B]">
                {log.actorName || log.actorUserId || "System"} •{" "}
                {new Date(log.createdAt).toLocaleDateString("en-IN")}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
