"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { users, documents, documentShares } from "@/db/schema";
import { clearSession, getCurrentUser, isUuid, setSession } from "@/lib/auth";
import { getAccess } from "@/lib/access";

export async function login(formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  if (!isUuid(userId)) redirect("/?error=invalid");

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) redirect("/?error=invalid");

  await setSession(user.id);
  redirect("/documents");
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function createDocument() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const [doc] = await db
    .insert(documents)
    .values({ ownerId: user.id })
    .returning({ id: documents.id });

  redirect(`/documents/${doc.id}`);
}

export type ShareResult = { ok?: string; error?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function shareDocument(
  docId: string,
  email: string,
  permission: string
): Promise<ShareResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Not signed in" };
  if (!isUuid(docId)) return { error: "Invalid document" };

  const { doc, access } = await getAccess(docId, user.id);
  if (!doc || access !== "owner") {
    return { error: "Only the owner can share this document" };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_RE.test(cleanEmail)) return { error: "Enter a valid email address" };
  if (permission !== "view" && permission !== "edit") {
    return { error: "Invalid permission" };
  }
  if (cleanEmail === user.email.toLowerCase()) {
    return { error: "You already own this document" };
  }

  const [target] = await db.select().from(users).where(eq(users.email, cleanEmail));
  if (!target) {
    return { error: "No user with that email. Try bob@ajaia.test or carol@ajaia.test" };
  }

  await db
    .insert(documentShares)
    .values({ documentId: docId, userId: target.id, permission })
    .onConflictDoUpdate({
      target: [documentShares.documentId, documentShares.userId],
      set: { permission },
    });

  revalidatePath(`/documents/${docId}`);
  return { ok: `Shared with ${target.name} (${permission})` };
}

export async function unshareDocument(docId: string, userId: string): Promise<ShareResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Not signed in" };
  if (!isUuid(docId) || !isUuid(userId)) return { error: "Invalid request" };

  const { doc, access } = await getAccess(docId, user.id);
  if (!doc || access !== "owner") {
    return { error: "Only the owner can change sharing" };
  }

  await db
    .delete(documentShares)
    .where(and(eq(documentShares.documentId, docId), eq(documentShares.userId, userId)));

  revalidatePath(`/documents/${docId}`);
  return { ok: "Access removed" };
}