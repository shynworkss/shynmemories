import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import {
  DEMO_GALLERIES,
  DEMO_INITIAL_AUDIT_LOGS,
  DEMO_INITIAL_RSVPS,
  DEMO_MEDIA_ITEMS,
  DEMO_ORG_ID,
  DEMO_PASSCODE_HASH,
  DEMO_WEDDING,
} from "@/lib/db/demo-data";
import {
  hashSecretCode,
  normaliseEmail,
  normalisePhone,
  sanitiseText,
  timingSafeHashEquals,
} from "@/lib/security/crypto";
import type {
  ApprovalStatus,
  AuditLogEntry,
  DownloadPolicy,
  GalleryCollection,
  MediaItem,
  PublicWeddingData,
  RsvpRecord,
  VenueRecord,
  WeddingEvent,
} from "@/types/wedding";

interface LocalStoreState {
  weddings: PublicWeddingData[];
  galleries: GalleryCollection[];
  mediaItems: MediaItem[];
  rsvps: RsvpRecord[];
  auditLogs: AuditLogEntry[];
  passcodeHashes: Record<string, { hash: string; failedAttempts: number; lockedUntil: number | null; revoked: boolean }>;
  favourites: Record<string, string[]>; // key: `${weddingId}:${sessionId}` -> mediaIds
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".next", "shyn-local-store.json");

function createInitialLocalStore(): LocalStoreState {
  return {
    weddings: [structuredClone(DEMO_WEDDING)],
    galleries: structuredClone(DEMO_GALLERIES),
    mediaItems: structuredClone(DEMO_MEDIA_ITEMS),
    rsvps: structuredClone(DEMO_INITIAL_RSVPS),
    auditLogs: structuredClone(DEMO_INITIAL_AUDIT_LOGS),
    passcodeHashes: {
      [DEMO_WEDDING.id]: {
        hash: DEMO_PASSCODE_HASH,
        failedAttempts: 0,
        lockedUntil: null,
        revoked: false,
      },
    },
    favourites: {},
  };
}

let inMemoryFallback: LocalStoreState | null = null;

async function readLocalStore(): Promise<LocalStoreState> {
  if (inMemoryFallback) return inMemoryFallback;
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreState;
    inMemoryFallback = parsed;
    return parsed;
  } catch {
    const initial = createInitialLocalStore();
    inMemoryFallback = initial;
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(state: LocalStoreState): Promise<void> {
  inMemoryFallback = state;
  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Keep inMemoryFallback if filesystem is read-only (e.g., serverless preview)
  }
}

function mapSupabaseWedding(row: Record<string, unknown>, venues: VenueRecord[], storyEntries: PublicWeddingData["storyEntries"], events: WeddingEvent[], scheduleItems: PublicWeddingData["scheduleItems"], faqs: PublicWeddingData["faqs"], galleryPreviewItems: MediaItem[], hostingRow?: Record<string, unknown> | null): PublicWeddingData {
  const themeConfig = (row.theme_config as PublicWeddingData["themeConfig"]) || DEMO_WEDDING.themeConfig;
  const rsvpConfig = (row.rsvp_config as PublicWeddingData["rsvpConfig"]) || DEMO_WEDDING.rsvpConfig;

  return {
    id: String(row.id),
    slug: String(row.slug),
    isDemo: Boolean(row.is_demo),
    status: row.status as PublicWeddingData["status"],
    coupleNameOne: String(row.couple_name_one),
    coupleNameTwo: String(row.couple_name_two),
    displayTitle: String(row.display_title),
    invitationLine: String(row.invitation_line || "Together with their families"),
    storyIntro: (row.story_intro as string | null) ?? null,
    storyVideoUrl: (row.story_video_url as string | null) ?? null,
    storyVideoPosterUrl: (row.story_video_poster_url as string | null) ?? null,
    closingMessage: String(row.closing_message || "With love and gratitude."),
    weddingDate: String(row.wedding_date),
    timezone: String(row.timezone || "Asia/Kolkata"),
    themeKey: row.theme_key as PublicWeddingData["themeKey"],
    themeConfig,
    coverImageUrl: String(row.cover_image_url || "/demo/wedding-sample.svg"),
    coverImageAlt: String(row.cover_image_alt || "Couple portrait"),
    illustrationUrl: String(row.illustration_url || "/illustrations/couple-arch.svg"),
    illustrationAlt: String(row.illustration_alt || "Watercolor wedding illustration"),
    publicEnabled: Boolean(row.public_enabled),
    memoriesEnabled: Boolean(row.memories_enabled),
    noIndex: Boolean(row.no_index),
    seoTitle: (row.seo_title as string | null) ?? null,
    seoDescription: (row.seo_description as string | null) ?? null,
    ogImageUrl: (row.og_image_url as string | null) ?? null,
    accessMode: row.access_mode as PublicWeddingData["accessMode"],
    downloadPolicy: row.download_policy as DownloadPolicy,
    rsvpConfig: {
      ...rsvpConfig,
      enabled: Boolean(row.rsvp_enabled),
      deadline: (row.rsvp_deadline as string | null) ?? null,
    },
    venues,
    storyEntries,
    events,
    scheduleItems,
    faqs,
    galleryPreviewItems,
    hosting: {
      planName: String(hostingRow?.plan_name || "SHYN Signature Memory Vault"),
      hostingStartAt: String(hostingRow?.start_at || row.hosting_start_at),
      hostingEndAt: String(hostingRow?.end_at || row.hosting_end_at),
      retentionStatus: (hostingRow?.status || row.retention_status || "active") as PublicWeddingData["hosting"]["retentionStatus"],
      gracePeriodDays: Number(hostingRow?.grace_period_days ?? 30),
      storageLimitBytes: Number(hostingRow?.storage_limit_bytes ?? 53687091200),
      storageUsedBytes: 0,
      retentionPolicySummary:
        "Hosting includes a 30-day export grace period after the hosting end date before archival.",
    },
  };
}

/**
 * Fetches ONLY approved public invitation fields for a wedding slug.
 * Never exposes private RSVP rows, access codes, or unpublished media.
 */
export async function getPublicWeddingBySlug(
  slug: string,
  options?: { includeDraftPreview?: boolean }
): Promise<PublicWeddingData | null> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;

    let query = admin.from("weddings").select("*").eq("slug", slug);
    if (!options?.includeDraftPreview) {
      query = query.eq("status", "published").eq("public_enabled", true);
    }

    const { data: weddingRow } = await query.maybeSingle();
    if (!weddingRow) return null;

    const weddingId = String(weddingRow.id);
    const [
      { data: venueRows },
      { data: storyRows },
      { data: eventRows },
      { data: scheduleRows },
      { data: faqRows },
      { data: galleryRows },
      { data: hostingRow },
    ] = await Promise.all([
      admin.from("venues").select("*").eq("wedding_id", weddingId),
      admin
        .from("story_entries")
        .select("*")
        .eq("wedding_id", weddingId)
        .eq("is_visible", true)
        .order("sort_order"),
      admin
        .from("wedding_events")
        .select("*")
        .eq("wedding_id", weddingId)
        .eq("is_visible", true)
        .order("sort_order"),
      admin
        .from("schedule_items")
        .select("*")
        .eq("wedding_id", weddingId)
        .eq("is_visible", true)
        .order("starts_at"),
      admin
        .from("faqs")
        .select("*")
        .eq("wedding_id", weddingId)
        .eq("is_visible", true)
        .order("sort_order"),
      admin
        .from("galleries")
        .select("id, event_id, is_private, published_at")
        .eq("wedding_id", weddingId),
      admin
        .from("subscription_or_hosting_records")
        .select("*")
        .eq("wedding_id", weddingId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const venues: VenueRecord[] = (venueRows || []).map((v) => ({
      id: String(v.id),
      weddingId,
      name: String(v.name),
      addressLine: String(v.address_line),
      city: String(v.city),
      state: String(v.state),
      postalCode: (v.postal_code as string | null) ?? null,
      country: String(v.country || "India"),
      latitude: (v.latitude as number | null) ?? null,
      longitude: (v.longitude as number | null) ?? null,
      googlePlaceId: (v.google_place_id as string | null) ?? null,
      googleMapsUrl: (v.google_maps_url as string | null) ?? null,
      embedEnabled: Boolean(v.embed_enabled),
      parkingNotes: (v.parking_notes as string | null) ?? null,
      arrivalNotes: (v.arrival_notes as string | null) ?? null,
      transitNote: (v.transit_note as string | null) ?? null,
      weatherNote: (v.weather_note as string | null) ?? null,
      contactPhone: (v.contact_phone as string | null) ?? null,
    }));

    const venueById = new Map(venues.map((v) => [v.id, v]));
    const publishedEventGalleryIds = new Set(
      (galleryRows || [])
        .filter((g) => g.published_at && g.event_id)
        .map((g) => String(g.event_id))
    );

    const nowMs = Date.now();
    const events: WeddingEvent[] = (eventRows || []).map((e) => ({
      id: String(e.id),
      weddingId,
      eventType: e.event_type as WeddingEvent["eventType"],
      title: String(e.title),
      slug: String(e.slug),
      caption: String(e.caption || ""),
      description: String(e.description || ""),
      eventDate: String(e.event_date),
      startTime: String(e.start_time).slice(0, 5),
      endTime: e.end_time ? String(e.end_time).slice(0, 5) : null,
      timezone: String(e.timezone || weddingRow.timezone || "Asia/Kolkata"),
      venueId: (e.venue_id as string | null) ?? null,
      venue: e.venue_id ? venueById.get(String(e.venue_id)) ?? null : null,
      coverImageUrl: (e.cover_image_url as string | null) ?? null,
      coverImageAlt: (e.cover_image_alt as string | null) ?? null,
      accentConfig: (e.accent_config as WeddingEvent["accentConfig"]) || {
        accentColor: "#682536",
        accentSoft: "#F8F0E7",
        motif: "floral",
      },
      sortOrder: Number(e.sort_order ?? 0),
      isVisible: Boolean(e.is_visible),
      hasPublishedGallery:
        publishedEventGalleryIds.has(String(e.id)) &&
        new Date(`${String(e.event_date)}T00:00:00`).getTime() <= nowMs,
    }));

    const storyEntries = (storyRows || []).map((s) => ({
      id: String(s.id),
      weddingId,
      title: String(s.title),
      body: String(s.body),
      eventDateLabel: String(s.event_date_label),
      imageUrl: (s.image_url as string | null) ?? null,
      imageAlt: (s.image_alt as string | null) ?? null,
      sortOrder: Number(s.sort_order ?? 0),
      isVisible: Boolean(s.is_visible),
    }));

    const scheduleItems = (scheduleRows || []).map((sc) => ({
      id: String(sc.id),
      weddingId,
      eventId: (sc.event_id as string | null) ?? null,
      venueId: (sc.venue_id as string | null) ?? null,
      venueName: sc.venue_id ? venueById.get(String(sc.venue_id))?.name ?? null : null,
      title: String(sc.title),
      description: (sc.description as string | null) ?? null,
      startsAt: String(sc.starts_at),
      endsAt: (sc.ends_at as string | null) ?? null,
      timezone: String(sc.timezone || weddingRow.timezone || "Asia/Kolkata"),
      sortOrder: Number(sc.sort_order ?? 0),
      isVisible: Boolean(sc.is_visible),
    }));

    const faqs = (faqRows || []).map((f) => ({
      id: String(f.id),
      weddingId,
      question: String(f.question),
      answer: String(f.answer),
      sortOrder: Number(f.sort_order ?? 0),
      isVisible: Boolean(f.is_visible),
    }));

    // Public gallery preview shows ONLY media from explicitly non-private galleries, or demo samples
    const publicGalleryIds = (galleryRows || [])
      .filter((g) => g.is_private === false && g.published_at)
      .map((g) => String(g.id));

    let galleryPreviewItems: MediaItem[] = [];
    if (publicGalleryIds.length > 0) {
      const { data: previewRows } = await admin
        .from("media_items")
        .select("*")
        .eq("wedding_id", weddingId)
        .in("gallery_id", publicGalleryIds)
        .eq("is_published", true)
        .eq("approval_status", "published")
        .order("sort_order")
        .limit(6);

      galleryPreviewItems = await Promise.all(
        (previewRows || []).map((m) => resolveMediaUrls(admin, m))
      );
    }

    return mapSupabaseWedding(
      weddingRow,
      venues,
      storyEntries,
      events,
      scheduleItems,
      faqs,
      galleryPreviewItems,
      hostingRow
    );
  }

  const store = await readLocalStore();
  const wedding = store.weddings.find((w) => w.slug === slug);
  if (!wedding) return null;
  if (!options?.includeDraftPreview && (wedding.status !== "published" || !wedding.publicEnabled)) {
    return null;
  }

  // Filter visible sub-items and attach venues
  const venueMap = new Map(wedding.venues.map((v) => [v.id, v]));
  const publishedEventGalleryIds = new Set(
    store.galleries
      .filter((g) => g.weddingId === wedding.id && g.publishedAt && g.eventId)
      .map((g) => g.eventId as string)
  );

  const nowMs = Date.now();
  return {
    ...wedding,
    storyEntries: wedding.storyEntries.filter((s) => s.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
    events: wedding.events
      .filter((e) => e.isVisible)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((e) => ({
        ...e,
        venue: e.venueId ? venueMap.get(e.venueId) ?? null : null,
        hasPublishedGallery:
          publishedEventGalleryIds.has(e.id) &&
          new Date(`${e.eventDate}T00:00:00`).getTime() <= nowMs,
      })),
    scheduleItems: wedding.scheduleItems
      .filter((s) => s.isVisible)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
    faqs: wedding.faqs.filter((f) => f.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

async function resolveMediaUrls(
  admin: NonNullable<ReturnType<typeof createSupabaseAdminClient>>,
  row: Record<string, unknown>
): Promise<MediaItem> {
  const provider = (row.storage_provider as MediaItem["storageProvider"]) || "supabase";
  let thumbnailUrl = String(row.thumbnail_key || row.storage_key);
  let previewUrl = String(row.storage_key);

  if (provider === "supabase") {
    const bucket = String(row.storage_bucket || "wedding-media");
    const thumbKey = String(row.thumbnail_key || row.storage_key);
    const { data: signedThumb } = await admin.storage
      .from(bucket)
      .createSignedUrl(thumbKey, 60 * 15);
    const { data: signedPreview } = await admin.storage
      .from(bucket)
      .createSignedUrl(String(row.storage_key), 60 * 15);

    thumbnailUrl = signedThumb?.signedUrl || "";
    previewUrl = signedPreview?.signedUrl || "";
  }

  return {
    id: String(row.id),
    weddingId: String(row.wedding_id),
    galleryId: String(row.gallery_id),
    mediaType: row.media_type as MediaItem["mediaType"],
    title: String(row.title),
    caption: (row.caption as string | null) ?? null,
    altText: String(row.alt_text || row.title),
    orientation: (row.orientation as MediaItem["orientation"]) || "landscape",
    width: (row.width as number | null) ?? null,
    height: (row.height as number | null) ?? null,
    durationSeconds: (row.duration_seconds as number | null) ?? null,
    storageProvider: provider,
    storageBucket: (row.storage_bucket as string | null) ?? null,
    storageKey: String(row.storage_key),
    thumbnailUrl,
    previewUrl,
    originalFilename: (row.original_filename as string | null) ?? null,
    videoProvider: (row.video_provider as MediaItem["videoProvider"]) ?? null,
    videoAssetId: (row.video_asset_id as string | null) ?? null,
    playbackId: (row.playback_id as string | null) ?? null,
    originalDownloadEnabled: Boolean(row.original_download_enabled),
    approvalStatus: row.approval_status as ApprovalStatus,
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    isDemoSample: provider === "demo",
    createdAt: String(row.created_at),
  };
}

export async function listWeddingsForAdmin(organisationId?: string | null): Promise<PublicWeddingData[]> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];

    let q = admin.from("weddings").select("*").order("created_at", { ascending: false });
    if (organisationId) q = q.eq("organisation_id", organisationId);

    const { data: rows } = await q;
    const results: PublicWeddingData[] = [];
    for (const row of rows || []) {
      const full = await getPublicWeddingBySlug(String(row.slug), { includeDraftPreview: true });
      if (full) results.push(full);
    }
    return results;
  }

  const store = await readLocalStore();
  return store.weddings;
}

export async function getWeddingById(weddingId: string): Promise<PublicWeddingData | null> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("weddings")
      .select("slug")
      .eq("id", weddingId)
      .maybeSingle();
    if (!data?.slug) return null;
    return getPublicWeddingBySlug(String(data.slug), { includeDraftPreview: true });
  }

  const store = await readLocalStore();
  return store.weddings.find((w) => w.id === weddingId) ?? null;
}

export async function verifyWeddingPasscode(opts: {
  weddingId: string;
  passcode: string;
}): Promise<{ ok: boolean; reason?: "invalid" | "locked" | "revoked" | "not_found" }> {
  const candidateHash = hashSecretCode(opts.passcode);

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return { ok: false, reason: "not_found" };

    const { data: codeRow } = await admin
      .from("gallery_access_codes")
      .select("*")
      .eq("wedding_id", opts.weddingId)
      .is("revoked_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!codeRow) return { ok: false, reason: "not_found" };
    if (codeRow.expires_at && new Date(String(codeRow.expires_at)).getTime() < Date.now()) {
      return { ok: false, reason: "revoked" };
    }
    if (codeRow.locked_until && new Date(String(codeRow.locked_until)).getTime() > Date.now()) {
      return { ok: false, reason: "locked" };
    }

    if (timingSafeHashEquals(candidateHash, String(codeRow.code_hash))) {
      await admin
        .from("gallery_access_codes")
        .update({ failed_attempt_count: 0, locked_until: null })
        .eq("id", codeRow.id);
      return { ok: true };
    }

    const nextAttempts = Number(codeRow.failed_attempt_count ?? 0) + 1;
    const lockedUntil =
      nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
    await admin
      .from("gallery_access_codes")
      .update({ failed_attempt_count: nextAttempts, locked_until: lockedUntil })
      .eq("id", codeRow.id);

    return { ok: false, reason: lockedUntil ? "locked" : "invalid" };
  }

  const store = await readLocalStore();
  const entry = store.passcodeHashes[opts.weddingId];
  if (!entry) return { ok: false, reason: "not_found" };
  if (entry.revoked) return { ok: false, reason: "revoked" };
  if (entry.lockedUntil && entry.lockedUntil > Date.now()) {
    return { ok: false, reason: "locked" };
  }

  if (timingSafeHashEquals(candidateHash, entry.hash)) {
    entry.failedAttempts = 0;
    entry.lockedUntil = null;
    await writeLocalStore(store);
    return { ok: true };
  }

  entry.failedAttempts += 1;
  if (entry.failedAttempts >= 5) {
    entry.lockedUntil = Date.now() + 15 * 60 * 1000;
  }
  await writeLocalStore(store);
  return { ok: false, reason: entry.lockedUntil ? "locked" : "invalid" };
}

export async function getPublishedMemoriesForWedding(opts: {
  weddingId: string;
  includeUnpublishedForStaffOrClient?: boolean;
  guestSessionId?: string | null;
}): Promise<{ galleries: GalleryCollection[]; mediaItems: MediaItem[] }> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return { galleries: [], mediaItems: [] };

    let gQuery = admin
      .from("galleries")
      .select("*")
      .eq("wedding_id", opts.weddingId)
      .order("sort_order");
    if (!opts.includeUnpublishedForStaffOrClient) {
      gQuery = gQuery.not("published_at", "is", null);
    }

    let mQuery = admin
      .from("media_items")
      .select("*")
      .eq("wedding_id", opts.weddingId)
      .order("sort_order");
    if (!opts.includeUnpublishedForStaffOrClient) {
      mQuery = mQuery.eq("is_published", true).eq("approval_status", "published");
    }

    const [{ data: galleryRows }, { data: mediaRows }] = await Promise.all([
      gQuery,
      mQuery,
    ]);

    const items = await Promise.all(
      (mediaRows || []).map((row) => resolveMediaUrls(admin, row))
    );

    const countByGallery = new Map<string, number>();
    const coverByGallery = new Map<string, string>();
    for (const item of items) {
      countByGallery.set(item.galleryId, (countByGallery.get(item.galleryId) ?? 0) + 1);
      if (!coverByGallery.has(item.galleryId) && item.thumbnailUrl) {
        coverByGallery.set(item.galleryId, item.thumbnailUrl);
      }
    }

    const galleries: GalleryCollection[] = (galleryRows || []).map((g) => ({
      id: String(g.id),
      weddingId: String(g.wedding_id),
      eventId: (g.event_id as string | null) ?? null,
      title: String(g.title),
      slug: String(g.slug),
      description: String(g.description || ""),
      collectionType: g.collection_type as GalleryCollection["collectionType"],
      isPrivate: Boolean(g.is_private),
      allowDownload: Boolean(g.allow_download),
      coverImageUrl: coverByGallery.get(String(g.id)) ?? null,
      itemCount: countByGallery.get(String(g.id)) ?? 0,
      sortOrder: Number(g.sort_order ?? 0),
      publishedAt: (g.published_at as string | null) ?? null,
    }));

    return { galleries, mediaItems: items };
  }

  const store = await readLocalStore();
  const favKey = opts.guestSessionId ? `${opts.weddingId}:${opts.guestSessionId}` : null;
  const favSet = new Set(favKey ? store.favourites[favKey] || [] : []);

  const items = store.mediaItems
    .filter((m) => {
      if (m.weddingId !== opts.weddingId) return false;
      if (opts.includeUnpublishedForStaffOrClient) return true;
      return m.isPublished && m.approvalStatus === "published";
    })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => ({
      ...m,
      isFavourite: favSet.has(m.id),
    }));

  const galleries = store.galleries
    .filter((g) => {
      if (g.weddingId !== opts.weddingId) return false;
      if (opts.includeUnpublishedForStaffOrClient) return true;
      return Boolean(g.publishedAt);
    })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((g) => ({
      ...g,
      itemCount: items.filter((m) => m.galleryId === g.id).length,
    }));

  return { galleries, mediaItems: items };
}

export async function upsertRsvp(opts: {
  weddingId: string;
  guestName: string;
  phone?: string;
  email?: string;
  attendanceStatus: RsvpRecord["attendanceStatus"];
  guestCount: number;
  attendingEventIds: string[];
  message?: string;
  isPublicBlessing?: boolean;
}): Promise<{ record: RsvpRecord; updatedExisting: boolean }> {
  const phoneNormalised = normalisePhone(opts.phone);
  const emailNormalised = normaliseEmail(opts.email);
  const cleanName = sanitiseText(opts.guestName);
  const cleanMessage = opts.message ? sanitiseText(opts.message) : null;
  const nowIso = new Date().toISOString();

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");

    // Deterministic duplicate check on wedding + normalised phone or email
    let existingId: string | null = null;
    if (phoneNormalised) {
      const { data } = await admin
        .from("rsvps")
        .select("id")
        .eq("wedding_id", opts.weddingId)
        .eq("phone_normalised", phoneNormalised)
        .maybeSingle();
      if (data?.id) existingId = String(data.id);
    }
    if (!existingId && emailNormalised) {
      const { data } = await admin
        .from("rsvps")
        .select("id")
        .eq("wedding_id", opts.weddingId)
        .eq("email_normalised", emailNormalised)
        .maybeSingle();
      if (data?.id) existingId = String(data.id);
    }

    if (existingId) {
      const { data: updated, error } = await admin
        .from("rsvps")
        .update({
          guest_name: cleanName,
          phone_normalised: phoneNormalised,
          email_normalised: emailNormalised,
          attendance_status: opts.attendanceStatus,
          guest_count: opts.guestCount,
          attending_event_ids: opts.attendingEventIds,
          message: cleanMessage,
          is_public_blessing: Boolean(opts.isPublicBlessing),
          consent_at: nowIso,
        })
        .eq("id", existingId)
        .select("*")
        .single();

      if (error || !updated) throw new Error("Could not update existing RSVP.");
      return {
        updatedExisting: true,
        record: {
          id: String(updated.id),
          weddingId: String(updated.wedding_id),
          guestName: String(updated.guest_name),
          phoneNormalised: (updated.phone_normalised as string | null) ?? null,
          emailNormalised: (updated.email_normalised as string | null) ?? null,
          attendanceStatus: updated.attendance_status as RsvpRecord["attendanceStatus"],
          guestCount: Number(updated.guest_count),
          attendingEventIds: (updated.attending_event_ids as string[]) || [],
          message: (updated.message as string | null) ?? null,
          isPublicBlessing: Boolean(updated.is_public_blessing),
          consentAt: String(updated.consent_at),
          createdAt: String(updated.created_at),
          updatedAt: String(updated.updated_at),
        },
      };
    }

    const { data: inserted, error } = await admin
      .from("rsvps")
      .insert({
        wedding_id: opts.weddingId,
        guest_name: cleanName,
        phone_normalised: phoneNormalised,
        email_normalised: emailNormalised,
        attendance_status: opts.attendanceStatus,
        guest_count: opts.guestCount,
        attending_event_ids: opts.attendingEventIds,
        message: cleanMessage,
        is_public_blessing: Boolean(opts.isPublicBlessing),
        consent_at: nowIso,
      })
      .select("*")
      .single();

    if (error || !inserted) throw new Error("Could not save RSVP.");
    return {
      updatedExisting: false,
      record: {
        id: String(inserted.id),
        weddingId: String(inserted.wedding_id),
        guestName: String(inserted.guest_name),
        phoneNormalised: (inserted.phone_normalised as string | null) ?? null,
        emailNormalised: (inserted.email_normalised as string | null) ?? null,
        attendanceStatus: inserted.attendance_status as RsvpRecord["attendanceStatus"],
        guestCount: Number(inserted.guest_count),
        attendingEventIds: (inserted.attending_event_ids as string[]) || [],
        message: (inserted.message as string | null) ?? null,
        isPublicBlessing: Boolean(inserted.is_public_blessing),
        consentAt: String(inserted.consent_at),
        createdAt: String(inserted.created_at),
        updatedAt: String(inserted.updated_at),
      },
    };
  }

  const store = await readLocalStore();
  const existing = store.rsvps.find(
    (r) =>
      r.weddingId === opts.weddingId &&
      ((phoneNormalised && r.phoneNormalised === phoneNormalised) ||
        (emailNormalised && r.emailNormalised === emailNormalised))
  );

  if (existing) {
    existing.guestName = cleanName;
    existing.phoneNormalised = phoneNormalised;
    existing.emailNormalised = emailNormalised;
    existing.attendanceStatus = opts.attendanceStatus;
    existing.guestCount = opts.guestCount;
    existing.attendingEventIds = opts.attendingEventIds;
    existing.message = cleanMessage;
    existing.isPublicBlessing = Boolean(opts.isPublicBlessing);
    existing.updatedAt = nowIso;
    await writeLocalStore(store);
    return { record: existing, updatedExisting: true };
  }

  const created: RsvpRecord = {
    id: crypto.randomUUID(),
    weddingId: opts.weddingId,
    guestName: cleanName,
    phoneNormalised,
    emailNormalised,
    attendanceStatus: opts.attendanceStatus,
    guestCount: opts.guestCount,
    attendingEventIds: opts.attendingEventIds,
    message: cleanMessage,
    isPublicBlessing: Boolean(opts.isPublicBlessing),
    consentAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.rsvps.unshift(created);
  await writeLocalStore(store);
  return { record: created, updatedExisting: false };
}

export async function listRsvpsForWedding(weddingId: string): Promise<RsvpRecord[]> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    const { data } = await admin
      .from("rsvps")
      .select("*")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false });

    return (data || []).map((r) => ({
      id: String(r.id),
      weddingId: String(r.wedding_id),
      guestName: String(r.guest_name),
      phoneNormalised: (r.phone_normalised as string | null) ?? null,
      emailNormalised: (r.email_normalised as string | null) ?? null,
      attendanceStatus: r.attendance_status as RsvpRecord["attendanceStatus"],
      guestCount: Number(r.guest_count),
      attendingEventIds: (r.attending_event_ids as string[]) || [],
      message: (r.message as string | null) ?? null,
      isPublicBlessing: Boolean(r.is_public_blessing),
      consentAt: String(r.consent_at),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
  }

  const store = await readLocalStore();
  return store.rsvps.filter((r) => r.weddingId === weddingId);
}

/**
 * Returns ONLY explicitly opted-in display names & blessing messages for the public wall.
 * Never exposes guest phone numbers, emails, headcounts, or attendance statuses.
 */
export async function getPublicBlessingsForWedding(
  weddingId: string
): Promise<Array<{ id: string; guestName: string; message: string }>> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    const { data } = await admin
      .from("rsvps")
      .select("id, guest_name, message")
      .eq("wedding_id", weddingId)
      .eq("is_public_blessing", true)
      .not("message", "is", null)
      .order("created_at", { ascending: false })
      .limit(12);

    return (data || [])
      .filter((row) => typeof row.message === "string" && row.message.trim().length > 0)
      .map((row) => ({
        id: String(row.id),
        guestName: String(row.guest_name),
        message: String(row.message).trim(),
      }));
  }

  const store = await readLocalStore();
  return store.rsvps
    .filter(
      (r) =>
        r.weddingId === weddingId &&
        Boolean(r.isPublicBlessing) &&
        typeof r.message === "string" &&
        r.message.trim().length > 0
    )
    .slice(0, 12)
    .map((r) => ({
      id: r.id,
      guestName: r.guestName,
      message: (r.message || "").trim(),
    }));
}

export async function createWeddingProject(input: {
  organisationId?: string;
  coupleNameOne: string;
  coupleNameTwo: string;
  slug: string;
  invitationLine: string;
  weddingDate: string;
  timezone: string;
  themeKey: PublicWeddingData["themeKey"];
  storyIntro?: string;
  closingMessage: string;
  accessMode: PublicWeddingData["accessMode"];
  downloadPolicy: DownloadPolicy;
  rsvpEnabled: boolean;
  memoriesEnabled: boolean;
  noIndex: boolean;
  passcode?: string;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueState: string;
  venueCountry: string;
  actorUserId: string;
  actorName: string;
}): Promise<{ wedding: PublicWeddingData; error?: string }> {
  const displayTitle = `${input.coupleNameOne} & ${input.coupleNameTwo}`;
  const weddingId = crypto.randomUUID();
  const venueId = crypto.randomUUID();

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin unavailable.");

    const { data: existingSlug } = await admin
      .from("weddings")
      .select("id")
      .eq("slug", input.slug)
      .maybeSingle();

    if (existingSlug) {
      return { wedding: DEMO_WEDDING, error: "That wedding URL slug is already taken." };
    }

    const orgId = input.organisationId || DEMO_ORG_ID;
    const { error: insertErr } = await admin.from("weddings").insert({
      id: weddingId,
      organisation_id: orgId,
      slug: input.slug,
      is_demo: false,
      status: "draft",
      couple_name_one: input.coupleNameOne,
      couple_name_two: input.coupleNameTwo,
      display_title: displayTitle,
      invitation_line: input.invitationLine,
      story_intro: input.storyIntro || null,
      closing_message: input.closingMessage,
      wedding_date: input.weddingDate,
      timezone: input.timezone,
      theme_key: input.themeKey,
      theme_config: DEMO_WEDDING.themeConfig,
      cover_image_url: "/demo/wedding-sample.svg",
      illustration_url: "/illustrations/couple-arch.svg",
      public_enabled: false,
      memories_enabled: input.memoriesEnabled,
      no_index: input.noIndex,
      rsvp_enabled: input.rsvpEnabled,
      rsvp_config: DEMO_WEDDING.rsvpConfig,
      access_mode: input.accessMode,
      download_policy: input.downloadPolicy,
    });

    if (insertErr) {
      return { wedding: DEMO_WEDDING, error: insertErr.message };
    }

    await admin.from("venues").insert({
      id: venueId,
      wedding_id: weddingId,
      name: input.venueName,
      address_line: input.venueAddress,
      city: input.venueCity,
      state: input.venueState,
      country: input.venueCountry,
    });

    if (input.passcode) {
      await admin.from("gallery_access_codes").insert({
        wedding_id: weddingId,
        code_hash: hashSecretCode(input.passcode),
        label: "Primary Guest Passcode",
      });
    }

    await admin.from("audit_logs").insert({
      organisation_id: orgId,
      wedding_id: weddingId,
      actor_user_id: input.actorUserId,
      action: "wedding.created",
      entity_type: "wedding",
      entity_id: weddingId,
      metadata: { slug: input.slug, displayTitle },
    });

    const created = await getPublicWeddingBySlug(input.slug, { includeDraftPreview: true });
    if (!created) throw new Error("Created wedding could not be reloaded.");
    return { wedding: created };
  }

  const store = await readLocalStore();
  if (store.weddings.some((w) => w.slug === input.slug)) {
    return { wedding: DEMO_WEDDING, error: "That wedding URL slug is already taken." };
  }

  const newVenue: VenueRecord = {
    id: venueId,
    weddingId,
    name: input.venueName,
    addressLine: input.venueAddress,
    city: input.venueCity,
    state: input.venueState,
    country: input.venueCountry,
    embedEnabled: true,
  };

  const haldiId = crypto.randomUUID();
  const weddingEventId = crypto.randomUUID();

  const newWedding: PublicWeddingData = {
    ...structuredClone(DEMO_WEDDING),
    id: weddingId,
    slug: input.slug,
    isDemo: false,
    status: "draft",
    coupleNameOne: input.coupleNameOne,
    coupleNameTwo: input.coupleNameTwo,
    displayTitle,
    invitationLine: input.invitationLine,
    storyIntro: input.storyIntro || null,
    closingMessage: input.closingMessage,
    weddingDate: input.weddingDate,
    timezone: input.timezone,
    themeKey: input.themeKey,
    publicEnabled: false,
    memoriesEnabled: input.memoriesEnabled,
    noIndex: input.noIndex,
    accessMode: input.accessMode,
    downloadPolicy: input.downloadPolicy,
    rsvpConfig: {
      ...DEMO_WEDDING.rsvpConfig,
      enabled: input.rsvpEnabled,
    },
    venues: [newVenue],
    storyEntries: [],
    events: [
      {
        id: haldiId,
        weddingId,
        eventType: "haldi",
        title: "Haldi Ceremony",
        slug: "haldi",
        caption: "A splash of yellow, a lifetime of joy.",
        description: "Morning blessings and turmeric ceremony.",
        eventDate: input.weddingDate.slice(0, 10),
        startTime: "09:30",
        endTime: "12:00",
        timezone: input.timezone,
        venueId,
        venue: newVenue,
        coverImageUrl: "/demo/haldi-sample.svg",
        coverImageAlt: "Haldi ceremony visual",
        accentConfig: {
          accentColor: "#D49B2A",
          accentSoft: "#FBF1D4",
          motif: "marigold",
        },
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: weddingEventId,
        weddingId,
        eventType: "wedding",
        title: "Wedding Ceremony",
        slug: "wedding",
        caption: "Two souls, one forever.",
        description: "Main wedding ceremony and celebrations.",
        eventDate: input.weddingDate.slice(0, 10),
        startTime: "18:30",
        endTime: "22:00",
        timezone: input.timezone,
        venueId,
        venue: newVenue,
        coverImageUrl: "/demo/wedding-sample.svg",
        coverImageAlt: "Wedding ceremony visual",
        accentConfig: {
          accentColor: "#682536",
          accentSoft: "#F8F0E7",
          motif: "floral",
        },
        sortOrder: 2,
        isVisible: true,
      },
    ],
    scheduleItems: [],
    faqs: [],
    galleryPreviewItems: [],
  };

  store.weddings.unshift(newWedding);
  if (input.passcode) {
    store.passcodeHashes[weddingId] = {
      hash: hashSecretCode(input.passcode),
      failedAttempts: 0,
      lockedUntil: null,
      revoked: false,
    };
  }
  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    organisationId: DEMO_ORG_ID,
    weddingId,
    actorUserId: input.actorUserId,
    actorName: input.actorName,
    action: "wedding.created",
    entityType: "wedding",
    entityId: weddingId,
    metadata: { slug: input.slug, displayTitle },
    createdAt: new Date().toISOString(),
  });

  await writeLocalStore(store);
  return { wedding: newWedding };
}

export async function updateWeddingSettings(opts: {
  weddingId: string;
  patch: Partial<{
    status: PublicWeddingData["status"];
    publicEnabled: boolean;
    memoriesEnabled: boolean;
    accessMode: PublicWeddingData["accessMode"];
    downloadPolicy: DownloadPolicy;
    noIndex: boolean;
    themeKey: PublicWeddingData["themeKey"];
    passcode: string;
    revokePasscode: boolean;
  }>;
  actorUserId: string;
  actorName: string;
}): Promise<PublicWeddingData | null> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;

    const dbPatch: Record<string, unknown> = {};
    if (opts.patch.status !== undefined) dbPatch.status = opts.patch.status;
    if (opts.patch.publicEnabled !== undefined) dbPatch.public_enabled = opts.patch.publicEnabled;
    if (opts.patch.memoriesEnabled !== undefined) dbPatch.memories_enabled = opts.patch.memoriesEnabled;
    if (opts.patch.accessMode !== undefined) dbPatch.access_mode = opts.patch.accessMode;
    if (opts.patch.downloadPolicy !== undefined) dbPatch.download_policy = opts.patch.downloadPolicy;
    if (opts.patch.noIndex !== undefined) dbPatch.no_index = opts.patch.noIndex;
    if (opts.patch.themeKey !== undefined) dbPatch.theme_key = opts.patch.themeKey;

    if (Object.keys(dbPatch).length > 0) {
      await admin.from("weddings").update(dbPatch).eq("id", opts.weddingId);
    }

    if (opts.patch.revokePasscode) {
      await admin
        .from("gallery_access_codes")
        .update({ revoked_at: new Date().toISOString() })
        .eq("wedding_id", opts.weddingId)
        .is("revoked_at", null);
    }

    if (opts.patch.passcode) {
      await admin
        .from("gallery_access_codes")
        .update({ revoked_at: new Date().toISOString() })
        .eq("wedding_id", opts.weddingId)
        .is("revoked_at", null);
      await admin.from("gallery_access_codes").insert({
        wedding_id: opts.weddingId,
        code_hash: hashSecretCode(opts.patch.passcode),
        label: "Updated Guest Passcode",
      });
    }

    await admin.from("audit_logs").insert({
      organisation_id: DEMO_ORG_ID,
      wedding_id: opts.weddingId,
      actor_user_id: opts.actorUserId,
      action: "wedding.settings_updated",
      entity_type: "wedding",
      entity_id: opts.weddingId,
      metadata: { changedKeys: Object.keys(opts.patch) },
    });

    return getWeddingById(opts.weddingId);
  }

  const store = await readLocalStore();
  const target = store.weddings.find((w) => w.id === opts.weddingId);
  if (!target) return null;

  if (opts.patch.status !== undefined) target.status = opts.patch.status;
  if (opts.patch.publicEnabled !== undefined) target.publicEnabled = opts.patch.publicEnabled;
  if (opts.patch.memoriesEnabled !== undefined) target.memoriesEnabled = opts.patch.memoriesEnabled;
  if (opts.patch.accessMode !== undefined) target.accessMode = opts.patch.accessMode;
  if (opts.patch.downloadPolicy !== undefined) target.downloadPolicy = opts.patch.downloadPolicy;
  if (opts.patch.noIndex !== undefined) target.noIndex = opts.patch.noIndex;
  if (opts.patch.themeKey !== undefined) target.themeKey = opts.patch.themeKey;

  if (opts.patch.revokePasscode && store.passcodeHashes[opts.weddingId]) {
    store.passcodeHashes[opts.weddingId].revoked = true;
  }

  if (opts.patch.passcode) {
    store.passcodeHashes[opts.weddingId] = {
      hash: hashSecretCode(opts.patch.passcode),
      failedAttempts: 0,
      lockedUntil: null,
      revoked: false,
    };
  }

  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    organisationId: DEMO_ORG_ID,
    weddingId: opts.weddingId,
    actorUserId: opts.actorUserId,
    actorName: opts.actorName,
    action: "wedding.settings_updated",
    entityType: "wedding",
    entityId: opts.weddingId,
    metadata: { changedKeys: Object.keys(opts.patch) },
    createdAt: new Date().toISOString(),
  });

  await writeLocalStore(store);
  return target;
}

export async function updateMediaApprovalStatus(opts: {
  weddingId: string;
  mediaIds: string[];
  approvalStatus: ApprovalStatus;
  actorUserId: string;
  actorName: string;
}): Promise<number> {
  const isPublished = opts.approvalStatus === "published";

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return 0;

    const { data } = await admin
      .from("media_items")
      .update({ approval_status: opts.approvalStatus, is_published: isPublished })
      .eq("wedding_id", opts.weddingId)
      .in("id", opts.mediaIds)
      .select("id");

    await admin.from("audit_logs").insert({
      organisation_id: DEMO_ORG_ID,
      wedding_id: opts.weddingId,
      actor_user_id: opts.actorUserId,
      action: `media.status_${opts.approvalStatus}`,
      entity_type: "media_item",
      entity_id: opts.mediaIds.join(","),
      metadata: { count: data?.length ?? 0 },
    });

    return data?.length ?? 0;
  }

  const store = await readLocalStore();
  let updated = 0;
  for (const item of store.mediaItems) {
    if (item.weddingId === opts.weddingId && opts.mediaIds.includes(item.id)) {
      item.approvalStatus = opts.approvalStatus;
      item.isPublished = isPublished;
      updated += 1;
    }
  }

  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    organisationId: DEMO_ORG_ID,
    weddingId: opts.weddingId,
    actorUserId: opts.actorUserId,
    actorName: opts.actorName,
    action: `media.status_${opts.approvalStatus}`,
    entityType: "media_item",
    entityId: opts.mediaIds.slice(0, 3).join(","),
    metadata: { count: updated },
    createdAt: new Date().toISOString(),
  });

  await writeLocalStore(store);
  return updated;
}

export async function toggleMediaFavourite(opts: {
  weddingId: string;
  mediaItemId: string;
  sessionId: string;
}): Promise<boolean> {
  const store = await readLocalStore();
  const key = `${opts.weddingId}:${opts.sessionId}`;
  const current = new Set(store.favourites[key] || []);
  let nextState = false;
  if (current.has(opts.mediaItemId)) {
    current.delete(opts.mediaItemId);
    nextState = false;
  } else {
    current.add(opts.mediaItemId);
    nextState = true;
  }
  store.favourites[key] = Array.from(current);
  await writeLocalStore(store);
  return nextState;
}

export async function listAuditLogs(organisationId?: string | null): Promise<AuditLogEntry[]> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];

    let q = admin
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (organisationId) q = q.eq("organisation_id", organisationId);

    const { data } = await q;
    return (data || []).map((a) => ({
      id: String(a.id),
      organisationId: String(a.organisation_id),
      weddingId: (a.wedding_id as string | null) ?? null,
      actorUserId: (a.actor_user_id as string | null) ?? null,
      actorName: null,
      action: String(a.action),
      entityType: String(a.entity_type),
      entityId: String(a.entity_id),
      metadata: (a.metadata as Record<string, unknown>) || {},
      createdAt: String(a.created_at),
    }));
  }

  const store = await readLocalStore();
  return store.auditLogs;
}
