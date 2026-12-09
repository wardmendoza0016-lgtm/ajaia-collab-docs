"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import SharePanel, { type ShareRow } from "./SharePanel";

type Status = "idle" | "saving" | "saved" | "error";

export default function Editor({
  docId,
  initialTitle,
  initialContent,
  access,
  editable,
  shares,
}: {
  docId: string;
  initialTitle: string;
  initialContent: string;
  access: string;
  editable: boolean;
  shares: ShareRow[];
}) {
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(
    async (patch: { title?: string; content?: string }) => {
      setStatus("saving");
      try {
        const res = await fetch(`/api/documents/${docId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Save failed");
        }
        setStatus("saved");
        setError(null);
      } catch (e) {
        setStatus("error");
        setError(e instanceof Error ? e.message : "Save failed");
      }
    },
    [docId]
  );

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editable,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => save({ content: editor.getHTML() }), 800);
    },
  });

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function commitTitle() {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(initialTitle);
      setError("Title can't be empty");
      setStatus("error");
      return;
    }
    if (trimmed !== initialTitle) save({ title: trimmed });
  }

  const btn = (active: boolean): React.CSSProperties => ({
    padding: "4px 10px",
    border: "1px solid #ccc",
    borderRadius: 6,
    background: active ? "#222" : "#fff",
    color: active ? "#fff" : "#222",
    cursor: "pointer",
  });

  return (
    <main style={{ maxWidth: 820, margin: "24px auto", padding: 16, fontFamily: "system-ui" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/documents">← All documents</Link>
        <small style={{ color: status === "error" ? "crimson" : "#666" }}>
          {status === "saving" && "Saving…"}
          {status === "saved" && "All changes saved"}
          {status === "error" && (error ?? "Error")}
          {" · "}
          {access === "owner" ? "You own this" : editable ? "Shared: can edit" : "Shared: view only"}
        </small>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={commitTitle}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        disabled={!editable}
        maxLength={200}
        aria-label="Document title"
        style={{ width: "100%", fontSize: 28, fontWeight: 600, border: "none", outline: "none", margin: "16px 0" }}
      />

      {access === "owner" && <SharePanel docId={docId} shares={shares} />}

      {editable && editor && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          <button style={btn(editor.isActive("bold"))} onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
          <button style={btn(editor.isActive("italic"))} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
          <button style={btn(editor.isActive("underline"))} onClick={() => editor.chain().focus().toggleUnderline().run()}><u>U</u></button>
          <button style={btn(editor.isActive("heading", { level: 1 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</button>
          <button style={btn(editor.isActive("heading", { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
          <button style={btn(editor.isActive("bulletList"))} onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
          <button style={btn(editor.isActive("orderedList"))} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
        </div>
      )}

      <div style={{ border: "1px solid #ddd", borderRadius: 8 }}>
        <EditorContent editor={editor} />
      </div>
    </main>
  );
}