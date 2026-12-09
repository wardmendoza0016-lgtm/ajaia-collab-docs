"use client";

import { useState, useTransition } from "react";
import { shareDocument, unshareDocument } from "@/app/actions";

export type ShareRow = {
  userId: string;
  name: string;
  email: string;
  permission: "view" | "edit";
};

export default function SharePanel({ docId, shares }: { docId: string; shares: ShareRow[] }) {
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
    <div className="share">
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {shares.length > 0 ? `Share (${shares.length})` : "Share"}
      </button>

      {open && (
        <div className="share-panel">
          <div className="share-form">
            <input
              type="email"
              placeholder="Teammate’s email, e.g. bob@ajaia.test"
              aria-label="Teammate’s email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              aria-label="Permission"
              value={permission}
              onChange={(e) => setPermission(e.target.value as "view" | "edit")}
            >
              <option value="edit">Can edit</option>
              <option value="view">Can view</option>
            </select>
            <button
              type="button"
              className="btn btn-primary"
              onClick={submit}
              disabled={pending || !email.trim()}
            >
              {pending ? "Sharing…" : "Share"}
            </button>
          </div>

          {message && (
            <p className={message.isError ? "msg-err" : "msg-ok"} role="status">
              {message.text}
            </p>
          )}

          <h3>People with access</h3>
          {shares.length === 0 ? (
            <p className="hint" style={{ margin: 0 }}>Only you can see this document.</p>
          ) : (
            <ul className="people">
              {shares.map((s) => (
                <li key={s.userId}>
                  <span>
                    <b>{s.name}</b> <span className="hint">{s.email}</span>
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="badge badge-shared">
                      {s.permission === "edit" ? "Can edit" : "Can view"}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => remove(s.userId)}
                      disabled={pending}
                    >
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}