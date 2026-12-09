import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getCurrentUser, isUuid } from "@/lib/auth";
import { canEdit, getAccess } from "@/lib/access";

const MAX_TITLE = 200;
const MAX_CONTENT = 500_000; // ~500 KB of HTML

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid document id" }, { status: 400 });

  const { doc, access } = await getAccess(id, user.id);
  if (!doc || !access) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  if (!canEdit(access)) return NextResponse.json({ error: "You have view-only access" }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const patch: { title?: string; content?: string; updatedAt: Date } = { updatedAt: new Date() };

  if ("title" in body) {
    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "Title must be text" }, { status: 400 });
    }
    const title = body.title.trim();
    if (title.length < 1 || title.length > MAX_TITLE) {
      return NextResponse.json({ error: `Title must be 1-${MAX_TITLE} characters` }, { status: 400 });
    }
    patch.title = title;
  }

  if ("content" in body) {
    if (typeof body.content !== "string" || body.content.length > MAX_CONTENT) {
      return NextResponse.json({ error: "Content is invalid or too large" }, { status: 400 });
    }
    patch.content = body.content;
  }

  if (patch.title === undefined && patch.content === undefined) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  await db.update(documents).set(patch).where(eq(documents.id, id));
  return NextResponse.json({ ok: true });
}