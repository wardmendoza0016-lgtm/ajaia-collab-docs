import { notFound, redirect } from "next/navigation";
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

  return (
    <Editor
      docId={doc.id}
      initialTitle={doc.title}
      initialContent={doc.content}
      access={access}
      editable={canEdit(access)}
    />
  );
}