import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { documentShares, users } from "@/db/schema";
import { getCurrentUser, isUuid } from "@/lib/auth";
import { canEdit, getAccess } from "@/lib/access";
import Editor from "./Editor";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { doc, access } = await getAccess(id, user.id);
  if (!doc || !access) notFound();

  // Only the owner sees the list of collaborators
  const shares =
    access === "owner"
      ? await db
          .select({
            userId: users.id,
            name: users.name,
            email: users.email,
            permission: documentShares.permission,
          })
          .from(documentShares)
          .innerJoin(users, eq(documentShares.userId, users.id))
          .where(eq(documentShares.documentId, id))
      : [];

  return (
    <Editor
      docId={doc.id}
      initialTitle={doc.title}
      initialContent={doc.content}
      access={access}
      editable={canEdit(access)}
      shares={shares}
    />
  );
}