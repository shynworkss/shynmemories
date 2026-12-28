import { NextRequest, NextResponse } from "next/server";
import { rsvpSubmissionSchema } from "@/lib/validation/schemas";
import { getPublicWeddingBySlug, upsertRsvp } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/rate-limit/limiter";
import { sendTransactionalEmail } from "@/lib/email/mailer";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    const rl = await checkRateLimit({
      key: `rsvp:${ip}`,
      limit: 12,
      windowSeconds: 600,
    });

    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many RSVP attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = rsvpSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Please check your RSVP details.";
      return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
    }

    // Honeypot triggered — silently reject as invalid submission without saving
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: false, error: "Submission rejected." }, { status: 400 });
    }

    const wedding = await getPublicWeddingBySlug(parsed.data.weddingSlug);
    if (!wedding) {
      return NextResponse.json({ ok: false, error: "Wedding invitation not found." }, { status: 404 });
    }

    if (!wedding.rsvpConfig.enabled) {
      return NextResponse.json({ ok: false, error: "RSVPs are closed for this wedding." }, { status: 403 });
    }

    if (
      wedding.rsvpConfig.deadline &&
      new Date(wedding.rsvpConfig.deadline).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { ok: false, error: "The RSVP deadline for this celebration has passed." },
        { status: 403 }
      );
    }

    if (wedding.rsvpConfig.requirePhone && !parsed.data.phone?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Phone number is required for this RSVP." },
        { status: 400 }
      );
    }

    const cappedGuestCount = wedding.rsvpConfig.allowPlusOnes
      ? Math.min(parsed.data.guestCount, wedding.rsvpConfig.maxGuestsPerRsvp)
      : 1;

    const validEventIds = new Set(wedding.events.map((e) => e.id));
    const safeEventIds = parsed.data.attendingEventIds.filter((id) => validEventIds.has(id));

    const { record, updatedExisting } = await upsertRsvp({
      weddingId: wedding.id,
      guestName: parsed.data.guestName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      attendanceStatus: parsed.data.attendanceStatus,
      guestCount: parsed.data.attendanceStatus === "no" ? 1 : cappedGuestCount,
      attendingEventIds: parsed.data.attendanceStatus === "no" ? [] : safeEventIds,
      message: parsed.data.message,
      isPublicBlessing: Boolean(parsed.data.isPublicBlessing),
    });

    let emailSent = false;
    if (parsed.data.email) {
      const emailRes = await sendTransactionalEmail({
        to: parsed.data.email,
        subject: `RSVP Confirmed — ${wedding.displayTitle}`,
        html: `<p>Dear ${parsed.data.guestName},</p><p>Thank you for your RSVP for <strong>${wedding.displayTitle}</strong>. Status recorded: <strong>${parsed.data.attendanceStatus.toUpperCase()}</strong>.</p><p>Warm regards,<br/>SHYN Memories</p>`,
      });
      emailSent = emailRes.sent;
    }

    return NextResponse.json({
      ok: true,
      updatedExisting,
      rsvpId: record.id,
      emailSent,
      message: `Thank you, ${parsed.data.guestName}. We have recorded your response for ${wedding.displayTitle}.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error saving RSVP. Please try again." },
      { status: 500 }
    );
  }
}
