import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentShares } from "@/db/schema";
import { resolveAccess, type Access } from "./permissions";

export { canEdit, resolveAccess, type Access } from "./permissions";

export async function getAccess(documentId: string, userId: string) {
  const [doc] = await db.select().from(documents).where(eq(documents.id, documentId));
  if (!doc) return { doc: null, access: null as Access };

  const [share] = await db
    .select()
    .from(documentShares)
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, userId)));

  return { doc, access: resolveAccess(doc.ownerId, userId, share?.permission) };
}