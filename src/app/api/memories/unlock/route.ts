import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { passcodeVerifySchema } from "@/lib/validation/schemas";
import { getPublicWeddingBySlug, verifyWeddingPasscode } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/rate-limit/limiter";
import { signGallerySessionToken } from "@/lib/security/crypto";
import { getGalleryCookieName } from "@/lib/auth/memories-access";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    const rl = await checkRateLimit({
      key: `mem-unlock:${ip}`,
      limit: 15,
      windowSeconds: 900,
    });

    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many unlock attempts. Please wait 15 minutes and try again.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = passcodeVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid passcode." },
        { status: 400 }
      );
    }

    const wedding = await getPublicWeddingBySlug(parsed.data.weddingSlug);
    if (!wedding || !wedding.memoriesEnabled) {
      return NextResponse.json(
        { ok: false, error: "Memories gallery is unavailable for this wedding." },
        { status: 404 }
      );
    }

    if (wedding.accessMode === "couple_only") {
      return NextResponse.json(
        { ok: false, error: "This gallery is restricted to the couple's login." },
        { status: 403 }
      );
    }

    const result = await verifyWeddingPasscode({
      weddingId: wedding.id,
      passcode: parsed.data.passcode,
    });

    if (!result.ok) {
      const msg =
        result.reason === "locked"
          ? "Too many incorrect passcodes. Access is temporarily locked for 15 minutes."
          : result.reason === "revoked"
            ? "This access code has expired or been revoked by the couple."
            : "Incorrect passcode. Please check the code shared by the couple or SHYN.";
      return NextResponse.json({ ok: false, error: msg }, { status: 401 });
    }

    const expMs = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    const token = signGallerySessionToken({
      weddingId: wedding.id,
      weddingSlug: wedding.slug,
      mode: "passcode",
      canDownload: wedding.downloadPolicy !== "disabled",
      guestSessionId: crypto.randomUUID(),
      exp: expMs,
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json({ ok: true });
    response.cookies.set(getGalleryCookieName(wedding.id), token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to verify access right now." },
      { status: 500 }
    );
  }
}
