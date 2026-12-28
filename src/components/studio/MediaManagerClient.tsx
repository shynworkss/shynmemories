"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, AlertCircle, Send } from "lucide-react";
import type { ApprovalStatus, GalleryCollection, MediaItem } from "@/types/wedding";

export function MediaManagerClient({
  weddingId,
  galleries,
  mediaItems,
  isSupabaseConfigured,
  mode = "studio",
}: {
  weddingId: string;
  galleries: GalleryCollection[];
  mediaItems: MediaItem[];
  isSupabaseConfigured: boolean;
  mode?: "studio" | "client";
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [targetGalleryId, setTargetGalleryId] = useState(galleries[0]?.id || "");
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyBulkStatus = async (approvalStatus: ApprovalStatus) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    setUploadError(null);
    setUploadStatus(null);

    try {
      const res = await fetch(`/api/studio/weddings/${weddingId}/media`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaIds: selectedIds, approvalStatus }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; updatedCount?: number };
      if (!res.ok || !data.ok) {
        setUploadError(data.error || "Could not update media status.");
      } else {
        setUploadStatus(
          `Updated ${data.updatedCount ?? selectedIds.length} item(s) to "${approvalStatus}".`
        );
        setSelectedIds([]);
        router.refresh();
      }
    } catch {
      setUploadError("Network error updating media status.");
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetGalleryId) return;

    setBusy(true);
    setUploadError(null);
    setUploadStatus(null);

    try {
      const isVideo = file.type.startsWith("video/");
      const initRes = await fetch(`/api/studio/weddings/${weddingId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId,
          galleryId: targetGalleryId,
          mediaType: isVideo ? "video" : "photo",
          title: file.name.replace(/\.[^.]+$/, ""),
          altText: file.name.replace(/\.[^.]+$/, ""),
          orientation: "landscape",
          mimeType: file.type || "image/jpeg",
          fileSizeBytes: file.size,
          originalFilename: file.name,
        }),
      });

      const initData = (await initRes.json()) as {
        ok: boolean;
        error?: string;
        signedUrl?: string;
      };

      if (!initRes.ok || !initData.ok || !initData.signedUrl) {
        setUploadError(initData.error || "Upload initialization failed.");
        setBusy(false);
        return;
      }

      const putRes = await fetch(initData.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });

      if (!putRes.ok) {
        setUploadError("Direct upload to private storage failed. You can retry safely.");
        setBusy(false);
        return;
      }

      setUploadStatus(`Uploaded "${file.name}" into Draft state.`);
      router.refresh();
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {uploadStatus ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-[#87927A] bg-[#ECF0E8] p-4 text-sm text-[#342522]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
          <span>{uploadStatus}</span>
        </div>
      ) : null}

      {uploadError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-[#B42318]/40 bg-[#FEF3F2] p-4 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      ) : null}

      {mode === "studio" ? (
        <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6">
          <h2
            className="text-2xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Upload to Private Storage
          </h2>
          <p className="mt-1 text-xs text-[#6E625B]">
            {isSupabaseConfigured
              ? "Files upload directly via signed URLs into the private Supabase Storage bucket (wedding-media) in Draft state."
              : "Connect Supabase environment variables to enable live file uploads into the private wedding-media bucket. Demo sample items below can still be moved through Draft -> Review -> Approved -> Published."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              aria-label="Target collection"
              value={targetGalleryId}
              onChange={(e) => setTargetGalleryId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#D8C49B] bg-white px-3 text-sm"
            >
              {galleries.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#682536] px-5 text-xs font-medium text-[#FFF9F2] hover:bg-[#4B1926]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? "Working..." : "Select Photo / Video to Upload"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/quicktime"
                disabled={busy}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </section>
      ) : null}

      {/* Bulk action toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-4">
        <span className="text-xs font-medium text-[#342522]">
          {selectedIds.length} selected
        </span>
        <div className="flex flex-wrap gap-2">
          {mode === "studio" ? (
            <>
              <button
                type="button"
                disabled={busy || selectedIds.length === 0}
                onClick={() => applyBulkStatus("review")}
                className="min-h-[40px] rounded-full border border-[#D8C49B] px-4 text-xs font-medium disabled:opacity-40"
              >
                Mark for Review
              </button>
              <button
                type="button"
                disabled={busy || selectedIds.length === 0}
                onClick={() => applyBulkStatus("published")}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#682536] px-4 text-xs font-medium text-[#FFF9F2] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Publish Selected
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy || selectedIds.length === 0}
                onClick={() => applyBulkStatus("approved")}
                className="min-h-[40px] rounded-full bg-[#5E7354] px-4 text-xs font-medium text-[#FFF9F2] disabled:opacity-40"
              >
                Approve Selected
              </button>
              <button
                type="button"
                disabled={busy || selectedIds.length === 0}
                onClick={() => applyBulkStatus("rejected")}
                className="min-h-[40px] rounded-full border border-[#B42318]/40 px-4 text-xs font-medium text-[#B42318] disabled:opacity-40"
              >
                Request Removal
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {mediaItems.map((item) => {
          const checked = selectedIds.includes(item.id);
          return (
            <label
              key={item.id}
              className={`cursor-pointer overflow-hidden rounded-2xl border bg-[#FFF9F2] p-2 transition-colors ${
                checked ? "border-[#682536] ring-2 ring-[#682536]/20" : "border-[#E7D9C9]"
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#F8F0E7]">
                <Image
                  src={item.thumbnailUrl}
                  alt={item.altText}
                  fill
                  sizes="(max-width: 640px) 45vw, 240px"
                  className="object-cover"
                />
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSelect(item.id)}
                  className="absolute top-2 left-2 h-4 w-4 accent-[#682536]"
                />
                <span className="absolute top-2 right-2 rounded-full bg-[#FFF9F2]/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#682536]">
                  {item.approvalStatus}
                </span>
              </div>
              <p className="mt-2 truncate text-xs font-medium text-[#342522]">
                {item.title}
              </p>
            </label>
          );
        })}
      </div>
    </div>
  );
}
