import { describe, expect, it } from "vitest";
import {
  hashSecretCode,
  normaliseEmail,
  normalisePhone,
  sanitizeStorageSegment,
  signGallerySessionToken,
  verifyGallerySessionToken,
} from "@/lib/security/crypto";
import {
  canAccessWeddingTenant,
  canCreateWedding,
  canDeleteWedding,
  canManageTeam,
  canViewRsvps,
} from "@/lib/permissions/rbac";
import { buildGoogleMapsDirectionsUrl } from "@/lib/maps/directions";
import { buildEventsIcsContent } from "@/lib/calendar/ics";
import { rsvpSubmissionSchema } from "@/lib/validation/schemas";
import { DEMO_WEDDING } from "@/lib/db/demo-data";

describe("Security & Cross-Wedding Token Isolation", () => {
  it("prevents Wedding A gallery cookie token from unlocking Wedding B", () => {
    const tokenForA = signGallerySessionToken({
      weddingId: "wedding-a-id",
      weddingSlug: "couple-a",
      mode: "passcode",
      canDownload: true,
      guestSessionId: "guest-1",
      exp: Date.now() + 60_000,
    });

    expect(verifyGallerySessionToken(tokenForA, "wedding-a-id")?.weddingId).toBe(
      "wedding-a-id"
    );
    expect(verifyGallerySessionToken(tokenForA, "wedding-b-id")).toBeNull();
  });

  it("rejects expired or tampered gallery session tokens", () => {
    const expired = signGallerySessionToken({
      weddingId: "wedding-a-id",
      weddingSlug: "couple-a",
      mode: "passcode",
      canDownload: true,
      guestSessionId: "guest-1",
      exp: Date.now() - 1000,
    });
    expect(verifyGallerySessionToken(expired, "wedding-a-id")).toBeNull();
    expect(verifyGallerySessionToken(`${expired}tamper`, "wedding-a-id")).toBeNull();
  });

  it("sanitises storage segments against path traversal", () => {
    expect(sanitizeStorageSegment("../../etc/passwd")).not.toContain("/");
    expect(sanitizeStorageSegment("../../etc/passwd")).not.toContain("..");
    expect(hashSecretCode("RIYASANU2026")).toHaveLength(64);
  });

  it("normalises phone and email deterministically", () => {
    expect(normalisePhone("+91 98450-12345")).toBe("+919845012345");
    expect(normaliseEmail("  Guest@Example.COM ")).toBe("guest@example.com");
  });
});

describe("RBAC & Cross-Tenant Rules", () => {
  it("restricts sensitive operations by staff role", () => {
    expect(canCreateWedding("platform_owner")).toBe(true);
    expect(canCreateWedding("studio_admin")).toBe(true);
    expect(canCreateWedding("media_manager")).toBe(false);

    expect(canDeleteWedding("platform_owner")).toBe(true);
    expect(canDeleteWedding("studio_admin")).toBe(false);

    expect(canManageTeam("platform_owner")).toBe(true);
    expect(canManageTeam("media_manager")).toBe(false);

    expect(canViewRsvps("media_manager", false)).toBe(false);
    expect(canViewRsvps("studio_admin", false)).toBe(true);
    expect(canViewRsvps(null, true)).toBe(true);
  });

  it("blocks cross-organisation and unassigned client wedding access", () => {
    expect(
      canAccessWeddingTenant({
        actorOrgId: "org-1",
        targetOrgId: "org-2",
        actorRole: "studio_admin",
        targetWeddingId: "wed-2",
      })
    ).toBe(false);

    expect(
      canAccessWeddingTenant({
        actorOrgId: null,
        targetOrgId: "org-2",
        actorRole: null,
        assignedClientWeddingIds: ["wed-1"],
        targetWeddingId: "wed-2",
      })
    ).toBe(false);
  });
});

describe("Maps, Calendar ICS & Validation", () => {
  it("builds valid Google Maps directions URL without requiring an API key", () => {
    const venue = DEMO_WEDDING.venues[0];
    const url = buildGoogleMapsDirectionsUrl(venue);
    expect(url).toContain("https://www.google.com/maps/dir/?api=1&destination=");
    expect(url).toContain("Leela");
  });

  it("builds valid RFC 5545 .ics calendar content with timezone", () => {
    const venuesById = new Map(DEMO_WEDDING.venues.map((v) => [v.id, v]));
    const ics = buildEventsIcsContent({
      coupleTitle: DEMO_WEDDING.displayTitle,
      events: DEMO_WEDDING.events,
      venuesById,
      weddingSlug: DEMO_WEDDING.slug,
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("TZID=Asia/Kolkata");
    expect(ics).toContain("Haldi Ceremony");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("rejects RSVP submissions that fill the honeypot field", () => {
    const result = rsvpSubmissionSchema.safeParse({
      weddingSlug: "riya-sanu",
      guestName: "Spam Bot",
      attendanceStatus: "yes",
      guestCount: 2,
      consentAccepted: true,
      website: "https://spam.example",
    });
    expect(result.success).toBe(false);
  });
});
