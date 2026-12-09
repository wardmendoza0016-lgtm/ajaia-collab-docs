"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import SharePanel, { type ShareRow } from "./SharePanel";

type Status = "idle" | "saving" | "saved" | "error";

function Tool({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="tool"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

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

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  function commitTitle() {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(initialTitle);
      setError("Title can’t be empty");
      setStatus("error");
      return;
    }
    if (trimmed !== initialTitle) save({ title: trimmed });
  }

  const statusLabel =
    status === "saving" ? "Saving…" :
    status === "saved" ? "Saved" :
    status === "error" ? (error ?? "Couldn’t save") : "";

  const accessLabel = access === "owner" ? "Owner" : editable ? "Can edit" : "View only";

  return (
    <>
      <header className="topbar">
        <Link href="/documents" className="back">← All documents</Link>
        <div className="user-chip">
          <span className="status" data-state={status} role="status" aria-live="polite">
            {statusLabel}
          </span>
          <span className={access === "owner" ? "badge" : "badge badge-shared"}>{accessLabel}</span>
        </div>
      </header>

      <main className="editor-wrap">
        <input
          className="doc-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          disabled={!editable}
          maxLength={200}
          aria-label="Document title"
        />

        {access === "owner" && <SharePanel docId={docId} shares={shares} />}

        {editable && editor && (
          <div className="toolbar" role="toolbar" aria-label="Formatting">
            <Tool label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></Tool>
            <Tool label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></Tool>
            <Tool label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><u>U</u></Tool>
            <span className="tool-sep" aria-hidden="true" />
            <Tool label="Heading 1" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</Tool>
            <Tool label="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Tool>
            <span className="tool-sep" aria-hidden="true" />
            <Tool label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</Tool>
            <Tool label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>Numbered</Tool>
          </div>
        )}

        <div className="paper">
          <EditorContent editor={editor} />
        </div>
      </main>
    </>
  );
}