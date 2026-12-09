import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents, documentShares, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { createDocument, logout } from "../actions";
import UploadButton from "./UploadButton";

const fmt = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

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
    <>
      <header className="topbar">
        <Link href="/documents" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Ajaia Docs
        </Link>
        <div className="user-chip">
          <span className="avatar" aria-hidden="true">{user.name[0]}</span>
          <span>{user.name}</span>
          <form action={logout}>
            <button type="submit" className="btn btn-sm">Switch user</button>
          </form>
        </div>
      </header>

      <main className="page">
        <div className="page-head">
          <h1>Documents</h1>
          <div className="actions">
            <form action={createDocument}>
              <button type="submit" className="btn btn-primary">New document</button>
            </form>
            <UploadButton />
          </div>
        </div>

        <h2 className="section-title">My documents</h2>
        {owned.length === 0 ? (
          <p className="empty">
            You don’t have any documents yet. Start a new one, or import a .docx, .md or .txt file.
          </p>
        ) : (
          <ul className="doc-list">
            {owned.map((d) => (
              <li key={d.id} className="doc-row owned">
                <Link href={`/documents/${d.id}`}>
                  <span>
                    <div className="doc-title-text">{d.title}</div>
                    <div className="doc-meta">Edited {fmt(d.updatedAt)}</div>
                  </span>
                  <span className="badge">Owner</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <h2 className="section-title">Shared with me</h2>
        {shared.length === 0 ? (
          <p className="empty">Nothing has been shared with you yet. Shared documents appear here.</p>
        ) : (
          <ul className="doc-list">
            {shared.map((d) => (
              <li key={d.id} className="doc-row shared">
                <Link href={`/documents/${d.id}`}>
                  <span>
                    <div className="doc-title-text">{d.title}</div>
                    <div className="doc-meta">
                      Shared by {d.ownerName}, edited {fmt(d.updatedAt)}
                    </div>
                  </span>
                  <span className="badge badge-shared">
                    {d.permission === "edit" ? "Can edit" : "View only"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}