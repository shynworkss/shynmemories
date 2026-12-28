"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, AlertCircle, CheckCircle2, Maximize2 } from "lucide-react";
import type { ApprovalStatus, GalleryCollection, MediaItem } from "@/types/wedding";

type FilterTab = "review" | "approved" | "published" | "all";

export function ClientApprovalClient({
  weddingId,
  galleries,
  mediaItems,
}: {
  weddingId: string;
  galleries: GalleryCollection[];
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const galleryNameMap = new Map(galleries.map((g) => [g.id, g.title]));

  useEffect(() => {
    if (previewItem) {
      dialogRef.current?.showModal();
    } else if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [previewItem]);

  const filtered = mediaItems.filter((m) => {
    if (filter === "all") return true;
    return m.approvalStatus === filter;
  });

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const updateStatus = async (ids: string[], approvalStatus: ApprovalStatus) => {
    if (ids.length === 0) return;
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/studio/weddings/${weddingId}/media`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaIds: ids, approvalStatus }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; updatedCount?: number };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Could not update approval status.");
      } else {
        setStatusMsg(
          approvalStatus === "approved"
            ? `Approved ${data.updatedCount ?? ids.length} item(s). SHYN can now publish them to your album.`
            : `Marked ${data.updatedCount ?? ids.length} item(s) for removal/edits.`
        );
        setSelectedIds([]);
        setPreviewItem(null);
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error updating approval.");
    } finally {
      setBusy(false);
    }
  };

  const counts = {
    review: mediaItems.filter((m) => m.approvalStatus === "review").length,
    approved: mediaItems.filter((m) => m.approvalStatus === "approved").length,
    published: mediaItems.filter((m) => m.approvalStatus === "published").length,
    all: mediaItems.length,
  };

  return (
    <div className="space-y-6">
      {statusMsg ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-[#87927A] bg-[#ECF0E8] p-4 text-sm text-[#342522]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-[#B42318]/40 bg-[#FEF3F2] p-4 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {/* Filter & Bulk Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `All (${counts.all})` },
              { key: "review", label: `Awaiting Review (${counts.review})` },
              { key: "approved", label: `Approved (${counts.approved})` },
              { key: "published", label: `Published (${counts.published})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors ${
                filter === tab.key
                  ? "bg-[#682536] text-[#FFFDF9]"
                  : "border border-[#E7D9C9] bg-[#FAF7F2] text-[#342522]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || selectedIds.length === 0}
            onClick={() => updateStatus(selectedIds, "approved")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-4 text-xs font-medium text-[#FFFDF9] disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Approve ({selectedIds.length})
          </button>
          <button
            type="button"
            disabled={busy || selectedIds.length === 0}
            onClick={() => updateStatus(selectedIds, "rejected")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B42318]/40 px-4 text-xs font-medium text-[#B42318] disabled:opacity-40"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Request Removal
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8C49B] bg-[#FFFDF9] p-10 text-center text-sm text-[#6E625B]">
          No items in this review filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {filtered.map((item) => {
            const checked = selectedIds.includes(item.id);
            const canDecide = item.approvalStatus !== "published";
            return (
              <article
                key={item.id}
                className={`overflow-hidden rounded-2xl border bg-[#FFFDF9] p-2.5 transition-colors ${
                  checked ? "border-[#682536] ring-2 ring-[#682536]/20" : "border-[#E7D9C9]"
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#FAF7F2]">
                  <Image
                    src={item.thumbnailUrl}
                    alt={item.altText}
                    fill
                    sizes="(max-width: 640px) 45vw, 240px"
                    className="object-cover"
                  />
                  {canDecide ? (
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.title}`}
                      checked={checked}
                      onChange={() => toggleId(item.id)}
                      className="absolute top-2 left-2 h-4 w-4 accent-[#682536]"
                    />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Inspect ${item.title}`}
                    className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#342522] shadow-xs hover:text-[#682536]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="absolute bottom-2 left-2 rounded-full bg-[#FFFDF9]/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#682536]">
                    {item.approvalStatus}
                  </span>
                </div>

                <p className="mt-2 truncate text-xs font-medium text-[#342522]">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-[#81746C]">
                  {galleryNameMap.get(item.galleryId) || "Collection"}
                </p>

                {canDecide ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus([item.id], "approved")}
                      className="min-h-[34px] rounded-full bg-[#3B4A2F] px-2 text-[11px] font-medium text-[#FFFDF9] hover:bg-[#2C3823]"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus([item.id], "rejected")}
                      className="min-h-[34px] rounded-full border border-[#E7D9C9] px-2 text-[11px] font-medium text-[#682536] hover:border-[#682536]"
                    >
                      Exclude
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {/* Inspection Dialog */}
      <dialog
        ref={dialogRef}
        aria-label={previewItem ? previewItem.title : "Photo preview"}
        onClose={() => setPreviewItem(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setPreviewItem(null);
        }}
        className="m-auto w-[min(94vw,54rem)] rounded-3xl border border-[#D8C49B] bg-[#1E1412] p-4 text-[#FFFDF9]"
      >
        {previewItem ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-medium">{previewItem.title}</h2>
                <p className="text-xs text-[#D8C49B]">
                  Status: {previewItem.approvalStatus.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/40">
              <Image
                src={previewItem.previewUrl}
                alt={previewItem.altText}
                fill
                className="object-contain"
              />
            </div>

            {previewItem.approvalStatus !== "published" ? (
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => updateStatus([previewItem.id], "rejected")}
                  className="min-h-[40px] rounded-full border border-white/25 px-4 text-xs font-medium text-[#FFFDF9]"
                >
                  Request Removal
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => updateStatus([previewItem.id], "approved")}
                  className="min-h-[40px] rounded-full bg-[#3B4A2F] px-5 text-xs font-medium text-[#FFFDF9]"
                >
                  Approve Photo
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
