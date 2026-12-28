import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canUploadAndOrganiseMedia } from "@/lib/permissions/rbac";
import {
  mediaApprovalSchema,
  mediaUploadInitSchema,
} from "@/lib/validation/schemas";
import { getWeddingById, updateMediaApprovalStatus } from "@/lib/db/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { sanitizeStorageSegment } from "@/lib/security/crypto";

const ALLOWED_PHOTO_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/quicktime"]);

/**
 * Initializes a direct signed upload session to private Supabase Storage
 * and inserts a media_items row in 'draft' state.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor || !canUploadAndOrganiseMedia(actor.staffRole)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Staff media permissions required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const parsed = mediaUploadInitSchema.safeParse({ ...body, weddingId: id });

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid media upload payload." },
      { status: 400 }
    );
  }

  const allowedSet =
    parsed.data.mediaType === "photo" ? ALLOWED_PHOTO_MIMES : ALLOWED_VIDEO_MIMES;
  if (!allowedSet.has(parsed.data.mimeType)) {
    return NextResponse.json(
      { ok: false, error: `Unsupported MIME type: ${parsed.data.mimeType}` },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Supabase Storage is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local to upload files directly to the private bucket.",
      },
      { status: 503 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Storage client unavailable." }, { status: 500 });
  }

  const ext = parsed.data.mimeType === "image/png"
    ? "png"
    : parsed.data.mimeType === "image/webp"
      ? "webp"
      : parsed.data.mimeType === "image/avif"
        ? "avif"
        : parsed.data.mimeType === "video/mp4"
          ? "mp4"
          : "jpg";

  const assetUuid = crypto.randomUUID();
  const storageKey = `${id}/${sanitizeStorageSegment(parsed.data.galleryId)}/${assetUuid}.${ext}`;

  const { data: signed, error: signErr } = await admin.storage
    .from("wedding-media")
    .createSignedUploadUrl(storageKey);

  if (signErr || !signed) {
    return NextResponse.json(
      { ok: false, error: signErr?.message || "Failed to generate signed upload URL." },
      { status: 500 }
    );
  }

  const { data: inserted, error: dbErr } = await admin
    .from("media_items")
    .insert({
      id: assetUuid,
      wedding_id: id,
      gallery_id: parsed.data.galleryId,
      media_type: parsed.data.mediaType,
      title: parsed.data.title,
      caption: parsed.data.caption || null,
      alt_text: parsed.data.altText || parsed.data.title,
      orientation: parsed.data.orientation,
      file_size_bytes: parsed.data.fileSizeBytes,
      mime_type: parsed.data.mimeType,
      original_filename: sanitizeStorageSegment(parsed.data.originalFilename),
      storage_provider: "supabase",
      storage_bucket: "wedding-media",
      storage_key: storageKey,
      thumbnail_key: storageKey,
      approval_status: "draft",
      is_published: false,
      uploaded_by: actor.userId,
    })
    .select("id")
    .single();

  if (dbErr || !inserted) {
    return NextResponse.json(
      { ok: false, error: dbErr?.message || "Failed to record media metadata." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    mediaId: inserted.id,
    storageKey,
    signedUrl: signed.signedUrl,
    token: signed.token,
  });
}

/**
 * Updates approval/publication state for media items.
 * Staff can move items across draft -> review -> approved -> published -> rejected.
 * Clients can approve or request changes (rejected) only for their own wedding.
 */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const isStaff = canUploadAndOrganiseMedia(actor.staffRole);
  const isAssignedClient = actor.clientWeddingIds.includes(id);

  if (!isStaff && !isAssignedClient) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const parsed = mediaApprovalSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid approval payload" }, { status: 400 });
  }

  // Clients can approve or reject media in review; only staff can publish
  if (
    !isStaff &&
    parsed.data.approvalStatus !== "approved" &&
    parsed.data.approvalStatus !== "rejected"
  ) {
    return NextResponse.json(
      { ok: false, error: "Clients may only approve or request changes on media." },
      { status: 403 }
    );
  }

  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ ok: false, error: "Wedding not found" }, { status: 404 });
  }

  const updatedCount = await updateMediaApprovalStatus({
    weddingId: id,
    mediaIds: parsed.data.mediaIds,
    approvalStatus: parsed.data.approvalStatus,
    actorUserId: actor.userId,
    actorName: actor.fullName,
  });

  return NextResponse.json({ ok: true, updatedCount });
}
