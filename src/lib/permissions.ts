export type Access = "owner" | "edit" | "view" | null;

export function resolveAccess(
  ownerId: string,
  userId: string,
  sharePermission?: "view" | "edit" | null
): Access {
  if (ownerId === userId) return "owner";
  return sharePermission ?? null;
}

export function canEdit(access: Access) {
  return access === "owner" || access === "edit";
}