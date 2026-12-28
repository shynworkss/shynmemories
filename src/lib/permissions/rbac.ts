import type { StaffRole } from "@/types/wedding";

export function canCreateWedding(role: StaffRole | null): boolean {
  return role === "platform_owner" || role === "studio_admin";
}

export function canEditWeddingContent(role: StaffRole | null): boolean {
  return role === "platform_owner" || role === "studio_admin";
}

export function canDeleteWedding(role: StaffRole | null): boolean {
  return role === "platform_owner";
}

export function canManageTeam(role: StaffRole | null): boolean {
  return role === "platform_owner";
}

export function canManageDownloadPermissions(role: StaffRole | null): boolean {
  return role === "platform_owner" || role === "studio_admin";
}

export function canUploadAndOrganiseMedia(role: StaffRole | null): boolean {
  return (
    role === "platform_owner" ||
    role === "studio_admin" ||
    role === "media_manager"
  );
}

export function canDeleteMedia(role: StaffRole | null): boolean {
  return role === "platform_owner" || role === "studio_admin";
}

export function canViewRsvps(role: StaffRole | null, isAssignedClient = false): boolean {
  if (isAssignedClient) return true;
  return role === "platform_owner" || role === "studio_admin";
}

export function canAccessWeddingTenant(opts: {
  actorOrgId?: string | null;
  targetOrgId: string;
  actorRole?: StaffRole | null;
  assignedClientWeddingIds?: string[];
  targetWeddingId: string;
}): boolean {
  if (
    opts.actorRole &&
    opts.actorOrgId &&
    opts.actorOrgId === opts.targetOrgId
  ) {
    return true;
  }
  if (opts.assignedClientWeddingIds?.includes(opts.targetWeddingId)) {
    return true;
  }
  return false;
}
