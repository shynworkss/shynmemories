export type StaffRole = "platform_owner" | "studio_admin" | "media_manager";

export type WeddingStatus = "draft" | "published" | "archived";

export type AccessMode =
  | "passcode"
  | "couple_only"
  | "invite_token"
  | "public_selected";

export type DownloadPolicy =
  | "disabled"
  | "web_only"
  | "high_res"
  | "selected_videos"
  | "all_originals";

export type ApprovalStatus =
  | "draft"
  | "review"
  | "approved"
  | "published"
  | "rejected";

export type RetentionStatus =
  | "active"
  | "grace_period"
  | "expired"
  | "renewed";

export type ThemeKey =
  | "watercolor_invitation"
  | "minimal_editorial"
  | "botanical_garden"
  | "dark_cinematic"
  | "traditional_heritage";

export type AnimationIntensity = "reduced" | "standard" | "expressive";

export type EventType =
  | "haldi"
  | "mehendi"
  | "sangeet"
  | "muhurtham"
  | "wedding"
  | "reception"
  | "custom";

export type CollectionType =
  | "haldi"
  | "mehendi"
  | "sangeet"
  | "muhurtham"
  | "wedding"
  | "reception"
  | "portraits"
  | "bts"
  | "reels"
  | "films"
  | "traditional_video";

export type MediaType = "photo" | "video";
export type MediaOrientation = "portrait" | "landscape" | "square";
export type AttendanceStatus = "yes" | "no" | "maybe";

export interface ThemeConfig {
  palette: {
    paper: string;
    paperLight: string;
    ink: string;
    wine: string;
    wineDark: string;
    gold: string;
    goldLight: string;
    sage: string;
    muted: string;
    border: string;
  };
  fontPairing: "cormorant_dm_sans" | "editorial_serif" | "heritage_classic";
  heroLayout: "illustrated_arch" | "portrait_split" | "centered_monogram";
  animationIntensity: AnimationIntensity;
  showCountdown: boolean;
  countdownCompletedMessage: string;
  showStorySection: boolean;
  showGalleryPreview: boolean;
  showFaqsSection: boolean;
  monogramText?: string;
}

export interface EventAccentConfig {
  accentColor: string;
  accentSoft: string;
  motif: "marigold" | "henna" | "diya" | "floral" | "sparkle" | "minimal";
  dressCode?: string;
  guestNotes?: string;
}

export interface VenueRecord {
  id: string;
  weddingId: string;
  name: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode?: string | null;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  googlePlaceId?: string | null;
  googleMapsUrl?: string | null;
  embedEnabled: boolean;
  parkingNotes?: string | null;
  arrivalNotes?: string | null;
  transitNote?: string | null;
  weatherNote?: string | null;
  contactPhone?: string | null;
}

export interface StoryEntry {
  id: string;
  weddingId: string;
  title: string;
  body: string;
  eventDateLabel: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  sortOrder: number;
  isVisible: boolean;
}

export interface WeddingEvent {
  id: string;
  weddingId: string;
  eventType: EventType;
  title: string;
  slug: string;
  caption: string;
  description: string;
  eventDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime?: string | null; // HH:mm
  timezone: string;
  venueId?: string | null;
  venue?: VenueRecord | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  accentConfig: EventAccentConfig;
  sortOrder: number;
  isVisible: boolean;
  hasPublishedGallery?: boolean;
}

export interface ScheduleItem {
  id: string;
  weddingId: string;
  eventId?: string | null;
  venueId?: string | null;
  venueName?: string | null;
  title: string;
  description?: string | null;
  startsAt: string; // ISO string
  endsAt?: string | null;
  timezone: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface FaqItem {
  id: string;
  weddingId: string;
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface StayOption {
  id: string;
  name: string;
  distanceNote: string;
  rateNote?: string;
  bookingNote?: string;
  bookingUrl?: string;
}

export interface ConciergeService {
  id: string;
  category: "salon" | "makeup" | "other";
  name: string;
  detailLine?: string;
  contactPhone?: string;
}

export interface RsvpConfig {
  enabled: boolean;
  deadline?: string | null;
  requirePhone: boolean;
  allowPlusOnes: boolean;
  maxGuestsPerRsvp: number;
  collectDietaryNotes: boolean;
  allowEventSelection: boolean;
  privacyNotice: string;
}

export interface GalleryCollection {
  id: string;
  weddingId: string;
  eventId?: string | null;
  title: string;
  slug: string;
  description: string;
  collectionType: CollectionType;
  isPrivate: boolean;
  allowDownload: boolean;
  coverImageUrl?: string | null;
  itemCount: number;
  sortOrder: number;
  publishedAt?: string | null;
}

export interface MediaItem {
  id: string;
  weddingId: string;
  galleryId: string;
  mediaType: MediaType;
  title: string;
  caption?: string | null;
  altText: string;
  orientation: MediaOrientation;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  storageProvider: "supabase" | "r2" | "demo";
  storageBucket?: string | null;
  storageKey: string;
  thumbnailUrl: string;
  previewUrl: string;
  originalFilename?: string | null;
  videoProvider?: "mux" | "supabase" | "demo" | null;
  videoAssetId?: string | null;
  playbackId?: string | null;
  originalDownloadEnabled: boolean;
  approvalStatus: ApprovalStatus;
  isPublished: boolean;
  sortOrder: number;
  isFavourite?: boolean;
  isDemoSample?: boolean;
  createdAt: string;
}

export interface HostingRetentionInfo {
  planName: string;
  hostingStartAt: string;
  hostingEndAt: string;
  retentionStatus: RetentionStatus;
  gracePeriodDays: number;
  storageLimitBytes: number;
  storageUsedBytes: number;
  retentionPolicySummary: string;
}

export interface PublicWeddingData {
  id: string;
  slug: string;
  isDemo: boolean;
  status: WeddingStatus;
  coupleNameOne: string;
  coupleNameTwo: string;
  displayTitle: string;
  invitationLine: string;
  storyIntro?: string | null;
  storyVideoUrl?: string | null;
  storyVideoPosterUrl?: string | null;
  closingMessage: string;
  weddingDate: string; // ISO date-time for primary ceremony
  timezone: string;
  themeKey: ThemeKey;
  themeConfig: ThemeConfig;
  coverImageUrl: string;
  coverImageAlt: string;
  illustrationUrl: string;
  illustrationAlt: string;
  publicEnabled: boolean;
  memoriesEnabled: boolean;
  noIndex: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImageUrl?: string | null;
  accessMode: AccessMode;
  downloadPolicy: DownloadPolicy;
  rsvpConfig: RsvpConfig;
  venues: VenueRecord[];
  storyEntries: StoryEntry[];
  events: WeddingEvent[];
  scheduleItems: ScheduleItem[];
  faqs: FaqItem[];
  stayOptions?: StayOption[];
  conciergeServices?: ConciergeService[];
  galleryPreviewItems: MediaItem[];
  hosting: HostingRetentionInfo;
}

export interface RsvpRecord {
  id: string;
  weddingId: string;
  guestName: string;
  phoneNormalised?: string | null;
  emailNormalised?: string | null;
  attendanceStatus: AttendanceStatus;
  guestCount: number;
  attendingEventIds: string[];
  message?: string | null;
  isPublicBlessing?: boolean;
  consentAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  organisationId: string;
  weddingId?: string | null;
  actorUserId?: string | null;
  actorName?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}
