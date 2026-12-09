"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, documents } from "@/db/schema";
import { clearSession, getCurrentUser, isUuid, setSession } from "@/lib/auth";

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