"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      router.push(`/documents/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setBusy(false);
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div style={{ display: "inline-block", marginLeft: 12 }}>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.md,.docx"
        onChange={onChange}
        hidden
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        style={{ padding: "8px 16px" }}
      >
        {busy ? "Importing…" : "Upload file"}
      </button>
      <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
        Supported: .txt, .md, .docx (max 2 MB). Becomes a new editable document.
      </div>
      {error && <div style={{ color: "crimson", marginTop: 4 }}>{error}</div>}
    </div>
  );
}