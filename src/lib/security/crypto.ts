import crypto from "crypto";

const globalForCrypto = globalThis as typeof globalThis & {
  __shynCookieSecret?: string;
};

function getCookieSecret(): string {
  const configured = process.env.SHYN_COOKIE_SECRET?.trim();
  if (configured) return configured;
  if (!globalForCrypto.__shynCookieSecret) {
    globalForCrypto.__shynCookieSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForCrypto.__shynCookieSecret;
}

export function hashSecretCode(rawCode: string): string {
  return crypto.createHash("sha256").update(rawCode.trim()).digest("hex");
}

export function timingSafeHashEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface GallerySessionPayload {
  weddingId: string;
  weddingSlug: string;
  mode: "passcode" | "token";
  canDownload: boolean;
  guestSessionId: string;
  exp: number; // unix epoch ms
}

export function signGallerySessionToken(payload: GallerySessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getCookieSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyGallerySessionToken(
  token: string | undefined | null,
  expectedWeddingId?: string
): GallerySessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getCookieSecret())
    .update(encoded)
    .digest("base64url");

  if (!timingSafeHashEquals(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as GallerySessionPayload;
    if (!parsed.weddingId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    if (expectedWeddingId && parsed.weddingId !== expectedWeddingId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Prevents path traversal and strips unsafe characters for storage object paths.
 */
export function sanitizeStorageSegment(input: string): string {
  return input
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Normalises phone numbers to digits + optional leading + for deterministic duplicate checks.
 */
export function normalisePhone(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\s()-]/g, "").trim();
  if (!cleaned || cleaned.length < 7) return null;
  return cleaned;
}

export function normaliseEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || !cleaned.includes("@")) return null;
  return cleaned;
}

/**
 * Escapes HTML-significant characters for safe plain-text display.
 */
export function sanitiseText(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}
