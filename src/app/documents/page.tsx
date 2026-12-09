import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentShares, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { createDocument, logout } from "../actions";
import UploadButton from "./UploadButton";

export default async function DocumentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const owned = await db
    .select()
    .from(documents)
    .where(eq(documents.ownerId, user.id))
    .orderBy(desc(documents.updatedAt));

  const shared = await db
    .select({
      id: documents.id,
      title: documents.title,
      updatedAt: documents.updatedAt,
      ownerName: users.name,
      permission: documentShares.permission,
    })
    .from(documentShares)
    .innerJoin(documents, eq(documentShares.documentId, documents.id))
    .innerJoin(users, eq(documents.ownerId, users.id))
    .where(eq(documentShares.userId, user.id))
    .orderBy(desc(documents.updatedAt));

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Documents</h1>
        <div>
          <span style={{ marginRight: 12 }}>Signed in as <b>{user.name}</b></span>
          <form action={logout} style={{ display: "inline" }}>
            <button type="submit">Switch user</button>
          </form>
        </div>
      </header>

      <div style={{ margin: "16px 0", display: "flex", alignItems: "flex-start" }}>
        <form action={createDocument}>
          <button type="submit" style={{ padding: "8px 16px" }}>+ New document</button>
        </form>
        <UploadButton />
      </div>

      <h2>My documents</h2>
      {owned.length === 0 && <p style={{ color: "#666" }}>No documents yet. Create one above.</p>}
      <ul>
        {owned.map((d) => (
          <li key={d.id}>
            <Link href={`/documents/${d.id}`}>{d.title}</Link>
            <small style={{ color: "#666" }}> · updated {d.updatedAt.toLocaleString()}</small>
          </li>
        ))}
      </ul>

      <h2>Shared with me</h2>
      {shared.length === 0 && <p style={{ color: "#666" }}>Nothing has been shared with you.</p>}
      <ul>
        {shared.map((d) => (
          <li key={d.id}>
            <Link href={`/documents/${d.id}`}>{d.title}</Link>
            <small style={{ color: "#666" }}> · from {d.ownerName} · {d.permission}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}