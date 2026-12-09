import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentShares } from "@/db/schema";

export type Access = "owner" | "edit" | "view" | null;

// Pure function: easy to unit test (this will be our automated test target)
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

export async function getAccess(documentId: string, userId: string) {
  const [doc] = await db.select().from(documents).where(eq(documents.id, documentId));
  if (!doc) return { doc: null, access: null as Access };

  const [share] = await db
    .select()
    .from(documentShares)
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, userId)));

  return { doc, access: resolveAccess(doc.ownerId, userId, share?.permission) };
}