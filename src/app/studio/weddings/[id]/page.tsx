import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Users,
  Images,
  Settings,
  ExternalLink,
  QrCode,
  Calendar,
} from "lucide-react";
import { getWeddingById } from "@/lib/db/repository";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canViewRsvps } from "@/lib/permissions/rbac";

export default async function StudioWeddingHubPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) notFound();

  const actor = await getAuthenticatedActor();
  const showRsvps = actor ? canViewRsvps(actor.staffRole) : false;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="rounded-full border border-[#D8C49B] bg-[#FFF9F2] px-3 py-0.5 text-xs font-medium uppercase text-[#682536]">
            {wedding.status} • /w/{wedding.slug}
          </span>
          <h1
            className="mt-2 text-4xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {wedding.displayTitle}
          </h1>
          <p className="mt-1 text-sm text-[#6E625B]">
            Hosting until {new Date(wedding.hosting.hostingEndAt).toLocaleDateString("en-IN")} •{" "}
            {wedding.hosting.planName}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/w/${wedding.slug}?preview=1`}
            target="_blank"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-5 text-xs font-medium text-[#FFF9F2]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Open Invitation
          </Link>
          <Link
            href={`/w/${wedding.slug}/memories`}
            target="_blank"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8C49B] bg-[#FFF9F2] px-5 text-xs font-medium text-[#342522]"
          >
            Open Memories Vault
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href={`/studio/weddings/${wedding.id}/media`}
          className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 transition-colors hover:border-[#B4935A]"
        >
          <Images className="h-6 w-6 text-[#B4935A]" aria-hidden="true" />
          <h2
            className="mt-3 text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Media &amp; Galleries
          </h2>
          <p className="mt-1 text-xs text-[#6E625B]">
            Upload photos &amp; videos, assign collections, and move items through Draft → Review → Published.
          </p>
        </Link>

        {showRsvps ? (
          <Link
            href={`/studio/weddings/${wedding.id}/rsvps`}
            className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 transition-colors hover:border-[#B4935A]"
          >
            <Users className="h-6 w-6 text-[#B4935A]" aria-hidden="true" />
            <h2
              className="mt-3 text-2xl font-medium text-[#682536]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              RSVPs &amp; CSV Export
            </h2>
            <p className="mt-1 text-xs text-[#6E625B]">
              Search guest responses, filter by celebration, and export hospitality CSV lists.
            </p>
          </Link>
        ) : null}

        <Link
          href={`/studio/weddings/${wedding.id}/settings`}
          className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 transition-colors hover:border-[#B4935A]"
        >
          <Settings className="h-6 w-6 text-[#B4935A]" aria-hidden="true" />
          <h2
            className="mt-3 text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Publish &amp; Access Settings
          </h2>
          <p className="mt-1 text-xs text-[#6E625B]">
            Publish checklist, theme selection, passcode rotation, and download permissions.
          </p>
        </Link>
      </div>

      {/* QR Code & Sharing Card */}
      <section className="grid gap-6 rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#B4935A]">
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Invitation QR &amp; Calendar
          </div>
          <h2
            className="text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Ready to Share on WhatsApp &amp; Print Inserts
          </h2>
          <p className="text-sm text-[#6E625B]">
            Print this QR code on welcome cards or table menus so guests can open{" "}
            <code>/w/{wedding.slug}</code> and the Memories vault effortlessly.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={`/api/studio/weddings/${wedding.id}/qr`}
              download={`${wedding.slug}-qr.svg`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#342522]"
            >
              Download QR SVG
            </a>
            <a
              href={`/api/calendar/${wedding.slug}`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#342522]"
            >
              <Calendar className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
              Download All Events (.ics)
            </a>
          </div>
        </div>
        <div className="flex justify-center md:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/studio/weddings/${wedding.id}/qr`}
            alt={`QR code for ${wedding.displayTitle}`}
            width={160}
            height={160}
            className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-2"
          />
        </div>
      </section>
    </div>
  );
}
