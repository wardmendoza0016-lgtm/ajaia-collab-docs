import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED = [".txt", ".md", ".docx"];

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function textToHtml(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

// Only keep tags our editor supports. Drops scripts, images, styles, etc.
function clean(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "h1", "h2", "h3", "p", "br", "strong", "em", "u", "s",
      "ul", "ol", "li", "blockquote", "code", "pre", "hr",
    ],
    allowedAttributes: {},
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let file: File | null = null;
  try {
    const form = await req.formData();
    const entry = form.get("file");
    if (entry instanceof File) file = entry;
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ error: "The file is empty" }, { status: 400 });
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File is too large (max 2 MB)" }, { status: 413 });
  }

  const name = file.name;
  const ext = name.slice(name.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json(
      { error: "Unsupported file type. Use .txt, .md or .docx" },
      { status: 415 }
    );
  }

  let html: string;
  try {
    if (ext === ".docx") {
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await mammoth.convertToHtml({ buffer });
      html = result.value;
    } else {
      const text = await file.text();
      html = ext === ".md" ? (marked.parse(text, { async: false }) as string) : textToHtml(text);
    }
  } catch {
    return NextResponse.json(
      { error: "Couldn't read that file. It may be corrupted." },
      { status: 422 }
    );
  }

  const content = clean(html);
  if (!content.trim()) {
    return NextResponse.json({ error: "No readable text found in the file" }, { status: 422 });
  }

  const title = name.slice(0, name.lastIndexOf(".")).trim().slice(0, 200) || "Imported document";

  const [doc] = await db
    .insert(documents)
    .values({ ownerId: user.id, title, content })
    .returning({ id: documents.id });

  return NextResponse.json({ id: doc.id });
}