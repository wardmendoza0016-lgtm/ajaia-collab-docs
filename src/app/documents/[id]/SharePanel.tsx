"use client";

import { useState, useTransition } from "react";
import { shareDocument, unshareDocument } from "@/app/actions";

export type ShareRow = {
  userId: string;
  name: string;
  email: string;
  permission: "view" | "edit";
};

export default function SharePanel({
  docId,
  shares,
}: {
  docId: string;
  shares: ShareRow[];
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"view" | "edit">("edit");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setMessage(null);
    startTransition(async () => {
      const res = await shareDocument(docId, email, permission);
      if (res.error) setMessage({ text: res.error, isError: true });
      else {
        setMessage({ text: res.ok ?? "Shared", isError: false });
        setEmail("");
      }
    });
  }

  function remove(userId: string) {
    setMessage(null);
    startTransition(async () => {
      const res = await unshareDocument(docId, userId);
      if (res.error) setMessage({ text: res.error, isError: true });
      else setMessage({ text: res.ok ?? "Removed", isError: false });
    });
  }

  return (
    <div style={{ margin: "8px 0" }}>
      <button onClick={() => setOpen(!open)} style={{ padding: "6px 14px" }}>
        Share {shares.length > 0 && `(${shares.length})`}
      </button>

      {open && (
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginTop: 8 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              type="email"
              placeholder="Email, e.g. bob@ajaia.test"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ flex: 1, minWidth: 200, padding: 6 }}
            />
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value as "view" | "edit")}
              style={{ padding: 6 }}
            >
              <option value="edit">Can edit</option>
              <option value="view">Can view</option>
            </select>
            <button onClick={submit} disabled={pending || !email.trim()} style={{ padding: "6px 14px" }}>
              {pending ? "Sharing…" : "Share"}
            </button>
          </div>

          {message && (
            <p style={{ color: message.isError ? "crimson" : "green", margin: "8px 0 0" }}>
              {message.text}
            </p>
          )}

          <h4 style={{ margin: "12px 0 4px" }}>People with access</h4>
          {shares.length === 0 && <p style={{ color: "#666", margin: 0 }}>Only you.</p>}
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {shares.map((s) => (
              <li key={s.userId}>
                {s.name} ({s.email}) · {s.permission}{" "}
                <button onClick={() => remove(s.userId)} disabled={pending}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}