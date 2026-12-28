import { z } from "zod";

export const rsvpSubmissionSchema = z.object({
  weddingSlug: z.string().trim().min(2).max(120),
  guestName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name is too long."),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160)
    .optional()
    .or(z.literal("")),
  attendanceStatus: z.enum(["yes", "no", "maybe"]),
  guestCount: z.coerce.number().int().min(1).max(20).default(1),
  attendingEventIds: z.array(z.string().min(1)).max(25).default([]),
  message: z.string().trim().max(800).optional().or(z.literal("")),
  isPublicBlessing: z.boolean().default(false),
  consentAccepted: z.literal(true, {
    error: "Please confirm you consent to sharing your RSVP with the couple and SHYN.",
  }),
  // Honeypot field — must stay empty for real guests
  website: z.string().max(0).optional().or(z.literal("")),
});

export type RsvpSubmissionInput = z.infer<typeof rsvpSubmissionSchema>;

export const passcodeVerifySchema = z.object({
  weddingSlug: z.string().trim().min(2).max(120),
  passcode: z
    .string()
    .trim()
    .min(4, "Please enter the gallery passcode.")
    .max(64),
});

export const createWeddingSchema = z.object({
  coupleNameOne: z.string().trim().min(1, "Partner 1 name is required.").max(80),
  coupleNameTwo: z.string().trim().min(1, "Partner 2 name is required.").max(80),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(90)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase letters, numbers, and hyphens."
    ),
  invitationLine: z.string().trim().min(2).max(140).default("Together with their families"),
  weddingDate: z.string().min(10),
  timezone: z.string().trim().min(3).max(60).default("Asia/Kolkata"),
  themeKey: z
    .enum([
      "watercolor_invitation",
      "minimal_editorial",
      "botanical_garden",
      "dark_cinematic",
      "traditional_heritage",
    ])
    .default("watercolor_invitation"),
  storyIntro: z.string().trim().max(1000).optional().or(z.literal("")),
  closingMessage: z
    .string()
    .trim()
    .max(500)
    .default("With love and gratitude, thank you for celebrating with us."),
  accessMode: z
    .enum(["passcode", "couple_only", "invite_token", "public_selected"])
    .default("passcode"),
  downloadPolicy: z
    .enum(["disabled", "web_only", "high_res", "selected_videos", "all_originals"])
    .default("web_only"),
  rsvpEnabled: z.boolean().default(true),
  memoriesEnabled: z.boolean().default(true),
  noIndex: z.boolean().default(false),
  passcode: z.string().trim().min(4).max(64).optional().or(z.literal("")),
  venueName: z.string().trim().min(2).max(160),
  venueAddress: z.string().trim().min(4).max(240),
  venueCity: z.string().trim().min(2).max(80),
  venueState: z.string().trim().min(2).max(80),
  venueCountry: z.string().trim().min(2).max(80).default("India"),
});

export const mediaUploadInitSchema = z.object({
  weddingId: z.string().uuid(),
  galleryId: z.string().uuid(),
  mediaType: z.enum(["photo", "video"]),
  title: z.string().trim().min(1).max(140),
  caption: z.string().trim().max(400).optional().or(z.literal("")),
  altText: z.string().trim().max(240).default(""),
  orientation: z.enum(["portrait", "landscape", "square"]).default("landscape"),
  mimeType: z.string().trim().min(3).max(120),
  fileSizeBytes: z.number().int().positive().max(2 * 1024 * 1024 * 1024),
  originalFilename: z.string().trim().min(1).max(240),
});

export const mediaApprovalSchema = z.object({
  mediaIds: z.array(z.string().min(1)).min(1).max(100),
  approvalStatus: z.enum(["draft", "review", "approved", "published", "rejected"]),
});
