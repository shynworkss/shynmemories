import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getPublishedMemoriesForWedding, getWeddingById } from "@/lib/db/repository";
import { checkMemoriesAccess } from "@/lib/auth/memories-access";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { sanitizeStorageSegment } from "@/lib/security/crypto";

export async function GET(req: NextRequest) {
  const weddingId = req.nextUrl.searchParams.get("weddingId");
  const mediaId = req.nextUrl.searchParams.get("mediaId");

  if (!weddingId || !mediaId) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  const wedding = await getWeddingById(weddingId);
  if (!wedding) {
    return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
  }

  const access = await checkMemoriesAccess(wedding);
  if (!access.authorized) {
    return NextResponse.json(
      { error: "Private Memories access required." },
      { status: 401 }
    );
  }

  if (!access.canDownload || wedding.downloadPolicy === "disabled") {
    return NextResponse.json(
      { error: "Downloads are disabled by the couple for this album." },
      { status: 403 }
    );
  }

  const { galleries, mediaItems } = await getPublishedMemoriesForWedding({
    weddingId: wedding.id,
    includeUnpublishedForStaffOrClient: access.isStaffOrClient,
    guestSessionId: access.guestSessionId,
  });

  const item = mediaItems.find((m) => m.id === mediaId);
  if (!item) {
    return NextResponse.json({ error: "Media item not found" }, { status: 404 });
  }

  const gallery = galleries.find((g) => g.id === item.galleryId);
  if (gallery && !gallery.allowDownload && !access.isStaffOrClient) {
    return NextResponse.json(
      { error: "Downloads are disabled for this collection." },
      { status: 403 }
    );
  }

  if (item.mediaType === "video" && wedding.downloadPolicy === "web_only") {
    return NextResponse.json(
      { error: "Video downloads require Selected Videos or Original Masters permission." },
      { status: 403 }
    );
  }

  // Supabase private bucket short-lived signed download URL
  if (item.storageProvider === "supabase" && isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Storage client unavailable" }, { status: 500 });
    }
    const { data, error } = await admin.storage
      .from(item.storageBucket || "wedding-media")
      .createSignedUrl(item.storageKey, 60, {
        download: item.originalFilename || `${sanitizeStorageSegment(item.title)}.jpg`,
      });

    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: "Could not generate download link" }, { status: 500 });
    }

    return NextResponse.redirect(data.signedUrl);
  }

  // Demo local asset download (strictly restricted to /public/demo or /public/illustrations)
  if (
    item.storageProvider === "demo" &&
    (item.storageKey.startsWith("/demo/") || item.storageKey.startsWith("/illustrations/"))
  ) {
    const safeRelative = item.storageKey.replace(/^\/+/, "");
    const absPath = path.resolve(process.cwd(), "public", safeRelative);
    const publicRoot = path.resolve(process.cwd(), "public");
    if (!absPath.startsWith(publicRoot)) {
      return NextResponse.json({ error: "Invalid asset path" }, { status: 403 });
    }

    try {
      const fileBuf = await fs.readFile(absPath);
      const ext = path.extname(absPath) || ".svg";
      const safeName = `${sanitizeStorageSegment(item.title)}${ext}`;
      return new NextResponse(fileBuf, {
        status: 200,
        headers: {
          "Content-Type": ext === ".svg" ? "image/svg+xml" : "application/octet-stream",
          "Content-Disposition": `attachment; filename="${safeName}"`,
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return NextResponse.json({ error: "Demo file missing" }, { status: 404 });
    }
  }

  return NextResponse.json({ error: "Download unavailable" }, { status: 404 });
}
