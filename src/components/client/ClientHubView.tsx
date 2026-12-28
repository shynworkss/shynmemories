"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useClientOrigin } from "@/hooks/useClientOrigin";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Heart,
  HardDrive,
  Lock,
  MessageSquareHeart,
  Search,
  Share2,
  Sparkles,
} from "lucide-react";
import type { MediaItem, PublicWeddingData, RsvpRecord } from "@/types/wedding";

export function ClientHubView({
  wedding,
  rsvps,
  mediaItems,
}: {
  wedding: PublicWeddingData;
  rsvps: RsvpRecord[];
  mediaItems: MediaItem[];
}) {
  const [guestQuery, setGuestQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "yes" | "maybe" | "no">("all");
  const [copiedLink, setCopiedLink] = useState(false);
  const [personalGuestName, setPersonalGuestName] = useState("");
  const [copiedPersonalLink, setCopiedPersonalLink] = useState(false);

  const yesParties = rsvps.filter((r) => r.attendanceStatus === "yes");
  const totalHeadcount = yesParties.reduce((sum, r) => sum + r.guestCount, 0);
  const pendingReviewCount = mediaItems.filter((m) => m.approvalStatus === "review").length;
  const publishedCount = mediaItems.filter((m) => m.isPublished).length;
  const blessings = rsvps.filter((r) => Boolean(r.message && r.message.trim()));

  const storagePct = Math.min(
    100,
    Math.max(
      2,
      Math.round(
        (wedding.hosting.storageUsedBytes / Math.max(1, wedding.hosting.storageLimitBytes)) * 100
      )
    )
  );
  const usedMb = Math.round(wedding.hosting.storageUsedBytes / (1024 * 1024));
  const limitGb = Math.round(wedding.hosting.storageLimitBytes / (1024 * 1024 * 1024));

  const filteredRsvps = rsvps.filter((r) => {
    if (statusFilter !== "all" && r.attendanceStatus !== statusFilter) return false;
    if (guestQuery.trim() && !r.guestName.toLowerCase().includes(guestQuery.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const origin = useClientOrigin("");
  const invitationUrl = origin
    ? `${origin}/w/${wedding.slug}`
    : `/w/${wedding.slug}`;

  const trimmedPersonalGuest = personalGuestName.trim();
  const personalizedInvitationUrl = trimmedPersonalGuest
    ? `${invitationUrl}?to=${encodeURIComponent(trimmedPersonalGuest)}`
    : invitationUrl;

  const whatsappInviteText = encodeURIComponent(
    `We are excited to invite you to celebrate ${wedding.displayTitle}'s wedding! View our schedule, venue directions & RSVP here: ${invitationUrl}`
  );

  const personalizedWhatsappText = encodeURIComponent(
    trimmedPersonalGuest
      ? `Dear ${trimmedPersonalGuest}, you are warmly invited to celebrate the wedding of ${wedding.displayTitle}! Open your personal invitation & RSVP here: ${personalizedInvitationUrl}`
      : `We are excited to invite you to celebrate ${wedding.displayTitle}'s wedding! View our schedule, venue directions & RSVP here: ${invitationUrl}`
  );

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleCopyPersonalInvite = async () => {
    try {
      await navigator.clipboard.writeText(personalizedInvitationUrl);
      setCopiedPersonalLink(true);
      window.setTimeout(() => setCopiedPersonalLink(false), 2400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Couple Welcome Hero */}
      <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 shadow-xs sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="mx-auto w-full max-w-[180px] md:col-span-4 md:max-w-[220px]">
            <Image
              src={wedding.illustrationUrl || "/illustrations/wc-couple-arch.jpg"}
              alt={wedding.illustrationAlt}
              width={400}
              height={500}
              className="h-auto w-full shyn-wc-art"
            />
          </div>

          <div className="space-y-3 text-center md:col-span-8 md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#682536]">
              <Sparkles className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
              Your Wedding &amp; Memory Suite
            </span>
            <h1
              className="text-4xl font-normal text-[#342522] sm:text-6xl"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {wedding.displayTitle}
            </h1>
            <p className="text-sm text-[#6E625B]">
              {wedding.venues[0]?.name} •{" "}
              {new Date(wedding.weddingDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            <div className="flex flex-wrap justify-center gap-2.5 pt-2 md:justify-start">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-5 text-xs font-medium text-[#FFFDF9] hover:bg-[#2C3823]"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedLink ? "Invitation Link Copied" : "Copy Invitation Link"}
              </button>
              <a
                href={`https://wa.me/?text=${whatsappInviteText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FAF7F2] px-4 text-xs font-medium text-[#342522] hover:border-[#682536]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                Share on WhatsApp
              </a>
              <Link
                href={`/w/${wedding.slug}`}
                target="_blank"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#682536] hover:bg-[#FAF7F2]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Preview Invitation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* At-a-Glance Metrics */}
      <section aria-label="Wedding summary metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#81746C]">
            Confirmed Guests
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-medium text-[#3B4A2F]">
            {totalHeadcount}
          </p>
          <p className="mt-1 text-xs text-[#6E625B]">
            Across {yesParties.length} attending parties ({rsvps.length} total RSVPs)
          </p>
        </div>

        <Link
          href={`/client/weddings/${wedding.slug}/gallery-approval`}
          className="rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 transition-colors hover:border-[#B4935A]"
        >
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#81746C]">
            Photos Awaiting Approval
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-medium text-[#682536]">
            {pendingReviewCount}
          </p>
          <p className="mt-1 text-xs font-medium text-[#682536] underline decoration-[#D8C49B]">
            {pendingReviewCount > 0 ? "Review & approve now →" : "All reviewed • Open queue →"}
          </p>
        </Link>

        <Link
          href={`/w/${wedding.slug}/memories`}
          target="_blank"
          className="rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 transition-colors hover:border-[#B4935A]"
        >
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#81746C]">
            Published Memories
          </p>
          <p className="tabular-nums mt-1.5 text-3xl font-medium text-[#342522]">
            {publishedCount}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6E625B]">
            <Lock className="h-3 w-3 text-[#B4935A]" aria-hidden="true" />
            Access: {wedding.accessMode.replace("_", " ")}
          </p>
        </Link>

        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#81746C]">
              Memory Vault Hosting
            </p>
            <HardDrive className="h-4 w-4 text-[#B4935A]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-sm font-semibold text-[#342522]">
            Active until{" "}
            {new Date(wedding.hosting.hostingEndAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E7D9C9]">
            <div
              className="h-full rounded-full bg-[#3B4A2F]"
              style={{ width: `${storagePct}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-[#6E625B]">
            {usedMb} MB of {limitGb} GB • {wedding.hosting.gracePeriodDays}-day export grace
          </p>
        </div>
      </section>

      {/* Personalized WhatsApp Invitation Builder */}
      <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-3xl font-normal text-[#342522]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Send Personalized Guest Invites
            </h2>
            <p className="text-xs text-[#6E625B]">
              Enter a guest or family name to greet them by name on the envelope and pre-fill their RSVP.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex-1">
            <span className="sr-only">Guest or family name for personalized invite</span>
            <input
              type="text"
              value={personalGuestName}
              onChange={(e) => setPersonalGuestName(e.target.value)}
              maxLength={60}
              placeholder="e.g., Vikram Uncle & Family"
              className="min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 text-sm text-[#342522] placeholder:text-[#81746C]/75"
            />
          </label>
          <button
            type="button"
            onClick={handleCopyPersonalInvite}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#3B4A2F] px-5 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[#2C3823]"
          >
            {copiedPersonalLink ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedPersonalLink ? "Personal Link Copied" : "Copy Personal Link"}
          </button>
          <a
            href={`https://wa.me/?text=${personalizedWhatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FAF7F2] px-5 text-xs font-medium text-[#682536] transition-colors hover:border-[#682536]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
            Send on WhatsApp
          </a>
        </div>

        <p className="mt-2.5 truncate rounded-xl bg-[#FAF7F2] px-3 py-2 font-mono text-[11px] text-[#6E625B]">
          {personalizedInvitationUrl}
        </p>
      </section>

      {/* Guest Blessings Keepsake Wall */}
      {blessings.length > 0 ? (
        <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <MessageSquareHeart className="h-5 w-5 text-[#682536]" aria-hidden="true" />
            <h2
              className="text-3xl font-normal text-[#342522]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Warm Wishes &amp; Blessings
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {blessings.slice(0, 6).map((b) => (
              <blockquote
                key={b.id}
                className="rounded-2xl border border-[#E7D9C9] bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#342522]"
              >
                <p className="italic">&ldquo;{b.message}&rdquo;</p>
                <footer className="mt-2 font-medium text-[#682536]">
                  — {b.guestName}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {/* Guest RSVPs & CSV Export */}
      <section className="space-y-4 rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-3xl font-normal text-[#342522]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Your Guest List &amp; RSVPs
            </h2>
            <p className="text-xs text-[#6E625B]">
              Track confirmed guests, dietary preferences, and download your hospitality list.
            </p>
          </div>
          <a
            href={`/api/studio/weddings/${wedding.id}/rsvps/export`}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#682536] px-5 text-xs font-medium text-[#FFFDF9] hover:bg-[#4B1926]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Guest CSV
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative flex items-center">
            <span className="sr-only">Search guests</span>
            <Search className="absolute left-3 h-4 w-4 text-[#81746C]" aria-hidden="true" />
            <input
              type="search"
              value={guestQuery}
              onChange={(e) => setGuestQuery(e.target.value)}
              placeholder="Search guest name..."
              className="min-h-[40px] rounded-xl border border-[#D8C49B] bg-white pr-3 pl-9 text-xs"
            />
          </label>
          {(["all", "yes", "maybe", "no"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[38px] rounded-full px-3.5 text-xs font-medium capitalize ${
                statusFilter === status
                  ? "bg-[#3B4A2F] text-[#FFFDF9]"
                  : "border border-[#E7D9C9] bg-[#FAF7F2] text-[#342522]"
              }`}
            >
              {status === "all" ? "All" : status}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E7D9C9]">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">Couple Guest RSVP Summary</caption>
            <thead className="border-b border-[#E7D9C9] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#6E625B]">
              <tr>
                <th scope="col" className="px-4 py-3">Guest</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Party Size</th>
                <th scope="col" className="px-4 py-3">Note / Dietary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7D9C9]">
              {filteredRsvps.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-[#6E625B]">
                    No RSVPs match your filter yet.
                  </td>
                </tr>
              ) : (
                filteredRsvps.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium text-[#342522]">{r.guestName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                          r.attendanceStatus === "yes"
                            ? "bg-[#ECF0E8] text-[#3E5236]"
                            : r.attendanceStatus === "maybe"
                              ? "bg-[#FBF1D4] text-[#6E5110]"
                              : "bg-[#F7EAE7] text-[#682536]"
                        }`}
                      >
                        {r.attendanceStatus}
                      </span>
                    </td>
                    <td className="tabular-nums px-4 py-3">{r.guestCount}</td>
                    <td className="max-w-xs px-4 py-3 text-xs text-[#6E625B]">
                      {r.message || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable Invitation QR */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-6 sm:flex-row">
        <div className="space-y-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#B4935A]">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Table Card &amp; Print QR
          </div>
          <h2
            className="text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Share Your Digital Album QR
          </h2>
          <p className="text-xs text-[#6E625B]">
            Download this vector QR to place on reception welcome boards or thank-you cards.
          </p>
          <div className="pt-2">
            <a
              href={`/api/studio/weddings/${wedding.id}/qr`}
              download={`${wedding.slug}-qr.svg`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C49B] px-4 text-xs font-medium text-[#342522] hover:border-[#682536]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download QR SVG
            </a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/studio/weddings/${wedding.id}/qr`}
          alt={`QR code for ${wedding.displayTitle}`}
          width={120}
          height={120}
          className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-1.5"
        />
      </section>
    </div>
  );
}
