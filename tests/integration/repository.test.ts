import { describe, expect, it } from "vitest";
import {
  getPublicBlessingsForWedding,
  getPublishedMemoriesForWedding,
  getPublicWeddingBySlug,
  upsertRsvp,
  verifyWeddingPasscode,
} from "@/lib/db/repository";
import { DEMO_PASSCODE, DEMO_WEDDING_ID } from "@/lib/db/demo-data";

describe("Repository Integration (Demo Store Fallback)", () => {
  it("loads Riya & Sanu demo wedding and returns null for unknown slug", async () => {
    const wedding = await getPublicWeddingBySlug("riya-sanu");
    expect(wedding).not.toBeNull();
    expect(wedding?.displayTitle).toBe("Riya & Sanu");
    expect(wedding?.events.length).toBeGreaterThanOrEqual(5);

    const missing = await getPublicWeddingBySlug("non-existent-couple-slug");
    expect(missing).toBeNull();
  });

  it("excludes unpublished/review media items from guest view", async () => {
    const guestView = await getPublishedMemoriesForWedding({
      weddingId: DEMO_WEDDING_ID,
      includeUnpublishedForStaffOrClient: false,
    });
    expect(guestView.mediaItems.every((m) => m.isPublished && m.approvalStatus === "published")).toBe(
      true
    );

    const staffView = await getPublishedMemoriesForWedding({
      weddingId: DEMO_WEDDING_ID,
      includeUnpublishedForStaffOrClient: true,
    });
    expect(staffView.mediaItems.length).toBeGreaterThan(guestView.mediaItems.length);
  });

  it("handles duplicate RSVPs deterministically by normalised phone", async () => {
    const first = await upsertRsvp({
      weddingId: DEMO_WEDDING_ID,
      guestName: "Karthik Hegde",
      phone: "+91 99000 11223",
      attendanceStatus: "yes",
      guestCount: 2,
      attendingEventIds: [],
      message: "First submission",
    });
    expect(first.updatedExisting).toBe(false);

    const second = await upsertRsvp({
      weddingId: DEMO_WEDDING_ID,
      guestName: "Karthik Hegde",
      phone: "+919900011223",
      attendanceStatus: "maybe",
      guestCount: 3,
      attendingEventIds: [],
      message: "Updated count",
    });
    expect(second.updatedExisting).toBe(true);
    expect(second.record.id).toBe(first.record.id);
    expect(second.record.attendanceStatus).toBe("maybe");
  });

  it("verifies valid demo passcode and rejects invalid passcode", async () => {
    const invalid = await verifyWeddingPasscode({
      weddingId: DEMO_WEDDING_ID,
      passcode: "WRONGCODE",
    });
    expect(invalid.ok).toBe(false);

    const valid = await verifyWeddingPasscode({
      weddingId: DEMO_WEDDING_ID,
      passcode: DEMO_PASSCODE,
    });
    expect(valid.ok).toBe(true);
  });

  it("exposes only opted-in public blessings without private RSVP fields", async () => {
    await upsertRsvp({
      weddingId: DEMO_WEDDING_ID,
      guestName: "Private Note Guest",
      phone: "+91 99000 55444",
      attendanceStatus: "yes",
      guestCount: 2,
      attendingEventIds: [],
      message: "Secret dietary note: vegan",
      isPublicBlessing: false,
    });

    await upsertRsvp({
      weddingId: DEMO_WEDDING_ID,
      guestName: "Public Wish Guest",
      phone: "+91 99000 55445",
      attendanceStatus: "yes",
      guestCount: 2,
      attendingEventIds: [],
      message: "Warmest wishes for your life together!",
      isPublicBlessing: true,
    });

    const blessings = await getPublicBlessingsForWedding(DEMO_WEDDING_ID);
    expect(blessings.some((b) => b.message.includes("Secret dietary"))).toBe(false);
    const pub = blessings.find((b) => b.guestName === "Public Wish Guest");
    expect(pub).toBeDefined();
    expect(Object.keys(pub || {}).sort()).toEqual(["guestName", "id", "message"]);
  });
});
