import { cookies } from "next/headers";
import { verifyGallerySessionToken } from "@/lib/security/crypto";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { DEMO_ORG_ID } from "@/lib/db/demo-data";
import type { PublicWeddingData } from "@/types/wedding";

export function getGalleryCookieName(weddingId: string): string {
  return `shyn_mem_${weddingId.replace(/[^a-zA-Z0-9]/g, "")}`;
}

export interface MemoriesAccessContext {
  authorized: boolean;
  isStaffOrClient: boolean;
  canDownload: boolean;
  guestSessionId: string | null;
}

/**
 * Verifies whether the current request is authorised to view a wedding's private Memories.
 * Strictly isolates weddingId so Gallery A access never grants Gallery B access.
 */
export async function checkMemoriesAccess(
  wedding: PublicWeddingData
): Promise<MemoriesAccessContext> {
  if (!wedding.memoriesEnabled) {
    return {
      authorized: false,
      isStaffOrClient: false,
      canDownload: false,
      guestSessionId: null,
    };
  }

  // 1. Check authenticated SHYN staff or assigned Couple/Client
  const actor = await getAuthenticatedActor();
  if (actor) {
    const isOrgStaff =
      Boolean(actor.staffRole) &&
      (actor.organisationId === DEMO_ORG_ID || Boolean(actor.organisationId));
    const isAssignedClient = actor.clientWeddingIds.includes(wedding.id);

    if (isOrgStaff || isAssignedClient) {
      return {
        authorized: true,
        isStaffOrClient: true,
        canDownload: wedding.downloadPolicy !== "disabled",
        guestSessionId: actor.userId,
      };
    }
  }

  // 2. If couple explicitly enabled public_selected mode
  if (wedding.accessMode === "public_selected") {
    return {
      authorized: true,
      isStaffOrClient: false,
      canDownload: wedding.downloadPolicy !== "disabled",
      guestSessionId: "public-viewer",
    };
  }

  // 3. couple_only blocks guest passcode access
  if (wedding.accessMode === "couple_only") {
    return {
      authorized: false,
      isStaffOrClient: false,
      canDownload: false,
      guestSessionId: null,
    };
  }

  // 4. Verify wedding-specific signed HttpOnly cookie
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(getGalleryCookieName(wedding.id))?.value;
  const session = verifyGallerySessionToken(rawToken, wedding.id);

  if (!session) {
    return {
      authorized: false,
      isStaffOrClient: false,
      canDownload: false,
      guestSessionId: null,
    };
  }

  return {
    authorized: true,
    isStaffOrClient: false,
    canDownload: session.canDownload && wedding.downloadPolicy !== "disabled",
    guestSessionId: session.guestSessionId,
  };
}
