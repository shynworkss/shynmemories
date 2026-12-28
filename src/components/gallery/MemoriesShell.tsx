"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useClientOrigin } from "@/hooks/useClientOrigin";
import {
  Heart,
  Download,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  Film,
  Smartphone,
  ShieldCheck,
  Clock,
  Check,
  ArrowLeft,
  Play,
} from "lucide-react";
import type { GalleryCollection, MediaItem, PublicWeddingData } from "@/types/wedding";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";
import { WatercolorDivider } from "@/components/invitation/WatercolorDivider";

export function MemoriesShell({
  wedding,
  galleries,
  mediaItems,
  activeCollectionSlug,
  canDownload,
}: {
  wedding: PublicWeddingData;
  galleries: GalleryCollection[];
  mediaItems: MediaItem[];
  activeCollectionSlug?: string;
  canDownload: boolean;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(activeCollectionSlug || "all");
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [favMap, setFavMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const item of mediaItems) {
      map[item.id] = Boolean(item.isFavourite);
    }
    return map;
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  const activeGallery = galleries.find((g) => g.slug === selectedSlug) ?? null;

  const photoItems = mediaItems.filter((item) => {
    if (item.mediaType !== "photo") return false;
    if (activeGallery && item.galleryId !== activeGallery.id) return false;
    if (favouritesOnly && !favMap[item.id]) return false;
    return true;
  });

  const cinematicFilms = mediaItems.filter(
    (item) =>
      item.mediaType === "video" &&
      item.orientation !== "portrait" &&
      (!activeGallery || item.galleryId === activeGallery.id)
  );

  const verticalReels = mediaItems.filter(
    (item) =>
      item.mediaType === "video" &&
      item.orientation === "portrait" &&
      (!activeGallery || item.galleryId === activeGallery.id)
  );

  useEffect(() => {
    if (lightboxIndex !== null) {
      lightboxRef.current?.showModal();
    } else if (lightboxRef.current?.open) {
      lightboxRef.current.close();
    }
  }, [lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photoItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photoItems.length) % photoItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, photoItems.length]);

  const toggleFavourite = async (mediaItemId: string) => {
    const next = !favMap[mediaItemId];
    setFavMap((prev) => ({ ...prev, [mediaItemId]: next }));
    try {
      await fetch("/api/memories/favourite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weddingId: wedding.id, mediaItemId }),
      });
    } catch {
      // Revert if network failed
      setFavMap((prev) => ({ ...prev, [mediaItemId]: !next }));
    }
  };

  const origin = useClientOrigin("");
  const galleryUrl = origin
    ? `${origin}/w/${wedding.slug}/memories`
    : `/w/${wedding.slug}/memories`;

  // Safe generic share text — NEVER embeds secret passcodes
  const safeWhatsappShare = `https://wa.me/?text=${encodeURIComponent(
    `View ${wedding.displayTitle}'s wedding memories album on SHYN Memories: ${galleryUrl} (Ask the couple for the private access code.)`
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(galleryUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore
    }
  };

  const currentPhoto =
    lightboxIndex !== null ? photoItems[lightboxIndex] ?? null : null;

  const endDateFormatted = (() => {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(wedding.hosting.hostingEndAt));
    } catch {
      return wedding.hosting.hostingEndAt.slice(0, 10);
    }
  })();

  return (
    <div className="min-h-dvh shyn-paper-surface">
      <header className="sticky top-0 z-40 border-b border-[#E7D9C9] bg-[#F8F0E7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <ShynWordmark href={`/w/${wedding.slug}`} compact />
            <Link
              href={`/w/${wedding.slug}`}
              className="hidden items-center gap-1.5 text-xs font-medium text-[#682536] hover:underline sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Invitation
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FFF9F2] px-3.5 text-xs font-medium text-[#342522] hover:border-[#B4935A]"
            >
              {copiedShare ? (
                <Check className="h-3.5 w-3.5 text-[#5E7354]" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
              )}
              {copiedShare ? "Link Copied" : "Copy Link"}
            </button>
            <a
              href={safeWhatsappShare}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center rounded-full bg-[#682536] px-4 text-xs font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
            >
              Share
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Memories Hero */}
        <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#F8F0E7] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#682536]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                Private Digital Memories
              </span>
              <h1
                className="mt-3 text-4xl font-medium text-[#682536] sm:text-5xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {wedding.displayTitle}
              </h1>
              <p className="mt-2 text-base text-[#342522]">
                A collection of moments from your celebration — curated, organised, and
                preserved by SHYN.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs text-[#6E625B]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D9C9] bg-[#F8F0E7] px-3 py-1.5">
                  <Download className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                  Downloads:{" "}
                  <strong className="text-[#342522]">
                    {canDownload ? wedding.downloadPolicy.replace("_", " ") : "Viewing only"}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D9C9] bg-[#F8F0E7] px-3 py-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                  Hosted until <strong className="text-[#342522]">{endDateFormatted}</strong>{" "}
                  ({wedding.hosting.gracePeriodDays}-day export grace period)
                </span>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E7D9C9]">
                <Image
                  src={wedding.coverImageUrl || "/demo/wedding-sample.svg"}
                  alt={wedding.coverImageAlt}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Collection Filter Cards */}
        <section aria-label="Collections" className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className="text-3xl font-medium text-[#682536]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Celebration Collections
            </h2>
            <button
              type="button"
              onClick={() => setFavouritesOnly((v) => !v)}
              aria-pressed={favouritesOnly}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors ${
                favouritesOnly
                  ? "border-[#682536] bg-[#682536] text-[#FFF9F2]"
                  : "border-[#D8C49B] bg-[#FFF9F2] text-[#342522]"
              }`}
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Favourites Only
            </button>
          </div>

          <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedSlug("all")}
              className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${
                selectedSlug === "all"
                  ? "bg-[#682536] text-[#FFF9F2]"
                  : "border border-[#E7D9C9] bg-[#FFF9F2] text-[#342522] hover:border-[#B4935A]"
              }`}
            >
              All Moments ({mediaItems.length})
            </button>
            {galleries.map((gal) => (
              <button
                key={gal.id}
                type="button"
                onClick={() => setSelectedSlug(gal.slug)}
                className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${
                  selectedSlug === gal.slug
                    ? "bg-[#682536] text-[#FFF9F2]"
                    : "border border-[#E7D9C9] bg-[#FFF9F2] text-[#342522] hover:border-[#B4935A]"
                }`}
              >
                {gal.title} ({gal.itemCount})
              </button>
            ))}
          </div>
        </section>

        {/* Photo Galleries */}
        <section className="mt-10" aria-label="Photo gallery">
          <div className="flex items-baseline justify-between">
            <h2
              className="text-3xl font-medium text-[#682536]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {activeGallery ? activeGallery.title : "Photographs"}
            </h2>
            {!canDownload ? (
              <span className="text-xs text-[#6E625B]">
                Downloads disabled by couple (viewing only)
              </span>
            ) : null}
          </div>

          {photoItems.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#D8C49B] bg-[#FFF9F2] p-8 text-center text-sm text-[#6E625B]">
              No photographs match the selected filter yet.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
              {photoItems.map((item, idx) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-2 shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F8F0E7]"
                    aria-label={`Open ${item.title} in full-screen lightbox`}
                  >
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.altText}
                      fill
                      sizes="(max-width: 640px) 46vw, 340px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="mt-2 flex items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#342522]">
                        {item.title}
                      </p>
                      {item.caption ? (
                        <p className="truncate text-[11px] text-[#81746C]">
                          {item.caption}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavourite(item.id)}
                        aria-pressed={Boolean(favMap[item.id])}
                        aria-label={`Favourite ${item.title}`}
                        className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border ${
                          favMap[item.id]
                            ? "border-[#682536] bg-[#682536] text-[#FFF9F2]"
                            : "border-[#E7D9C9] text-[#6E625B] hover:border-[#682536]"
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {canDownload ? (
                        <a
                          href={`/api/memories/download?weddingId=${encodeURIComponent(
                            wedding.id
                          )}&mediaId=${encodeURIComponent(item.id)}`}
                          aria-label={`Download ${item.title}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[#E7D9C9] text-[#342522] hover:border-[#B4935A]"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Cinematic Films Section */}
        {cinematicFilms.length > 0 ? (
          <section className="mt-14" aria-label="Cinematic films">
            <WatercolorDivider />
            <div className="flex items-center gap-2">
              <Film className="h-5 w-5 text-[#B4935A]" aria-hidden="true" />
              <h2
                className="text-3xl font-medium text-[#682536]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Cinematic Films
              </h2>
            </div>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {cinematicFilms.map((film) => (
                <article
                  key={film.id}
                  className="overflow-hidden rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-4 shadow-xs"
                >
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#F8F0E7]">
                    <Image
                      src={film.thumbnailUrl}
                      alt={film.altText}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#342522]/35 p-4 text-center text-[#FFF9F2]">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#682536]">
                        <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                      </span>
                      <p className="mt-2 text-xs font-medium">
                        {film.videoProvider === "mux" && film.playbackId
                          ? "Adaptive Mux Stream Ready"
                          : "Demo Film Poster — Connect Mux or upload video in Studio"}
                      </p>
                    </div>
                  </div>
                  <h3
                    className="mt-3 text-2xl font-medium text-[#682536]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {film.title}
                  </h3>
                  {film.caption ? (
                    <p className="mt-1 text-sm text-[#6E625B]">{film.caption}</p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Vertical Phone Portraits & Social Reels Section */}
        {verticalReels.length > 0 ? (
          <section className="mt-14" aria-label="Phone portraits and reels">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-[#B4935A]" aria-hidden="true" />
              <h2
                className="text-3xl font-medium text-[#682536]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Phone Portraits &amp; Social Reels
              </h2>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {verticalReels.map((reel) => (
                <article
                  key={reel.id}
                  className="overflow-hidden rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-2.5"
                >
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-[#F8F0E7]">
                    <Image
                      src={reel.thumbnailUrl}
                      alt={reel.altText}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#342522]/75 via-transparent to-transparent p-3 text-[#FFF9F2]">
                      <div>
                        <p className="text-xs font-medium">{reel.title}</p>
                        {reel.durationSeconds ? (
                          <p className="text-[11px] opacity-80">
                            0:{String(reel.durationSeconds).padStart(2, "0")} Vertical Reel
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Retention & Hosting Policy Footer */}
        <section className="mt-14 rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-5 text-xs leading-relaxed text-[#6E625B]">
          <strong className="text-[#342522]">Hosting &amp; Retention Policy:</strong>{" "}
          {wedding.hosting.retentionPolicySummary}
        </section>
      </main>

      {/* Accessible Native Dialog Lightbox */}
      <dialog
        ref={lightboxRef}
        aria-label={currentPhoto ? currentPhoto.title : "Photo Lightbox"}
        onClose={() => setLightboxIndex(null)}
        onClick={(e) => {
          if (e.target === lightboxRef.current) setLightboxIndex(null);
        }}
        className="m-auto w-[min(95vw,64rem)] rounded-3xl border border-[#D8C49B] bg-[#1E1412] p-3 text-[#FFF9F2] shadow-2xl sm:p-5"
      >
        {currentPhoto ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-medium text-[#FFF9F2]">
                  {currentPhoto.title}
                </h2>
                {currentPhoto.caption ? (
                  <p className="truncate text-xs text-[#D8C49B]">
                    {currentPhoto.caption}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                {canDownload ? (
                  <a
                    href={`/api/memories/download?weddingId=${encodeURIComponent(
                      wedding.id
                    )}&mediaId=${encodeURIComponent(currentPhoto.id)}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#682536] px-4 text-xs font-medium text-[#FFF9F2]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </a>
                ) : null}
                <button
                  type="button"
                  autoFocus
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lightbox"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/40">
              <Image
                src={currentPhoto.previewUrl}
                alt={currentPhoto.altText}
                fill
                className="object-contain"
              />
            </div>

            {photoItems.length > 1 ? (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + photoItems.length) % photoItems.length
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-white/10 px-4 text-xs font-medium hover:bg-white/20"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <span className="tabular-nums text-xs text-[#D8C49B]">
                  {(lightboxIndex ?? 0) + 1} / {photoItems.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % photoItems.length
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-white/10 px-4 text-xs font-medium hover:bg-white/20"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
