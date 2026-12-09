import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { login } from "./actions";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getCurrentUser()) redirect("/documents");

  const { error } = await searchParams;
  const allUsers = await db.select().from(users).orderBy(users.name);

  return (
    <main className="login">
      <div className="login-card">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Ajaia Docs
        </div>
        <h1>Sign in to your workspace</h1>
        <p>This is a demo workspace. Choose a teammate to continue. No password needed.</p>
        {error && (
          <p className="error" role="alert">
            We couldn’t find that user. Pick one from the list.
          </p>
        )}
        <form action={login}>
          <fieldset className="user-list">
            <legend className="hint" style={{ marginBottom: 8 }}>Teammates</legend>
            {allUsers.map((u) => (
              <label key={u.id} className="user-option">
                <input type="radio" name="userId" value={u.id} required />
                <span className="avatar" aria-hidden="true">{u.name[0]}</span>
                <span>
                  <div className="user-name">{u.name}</div>
                  <div className="user-email">{u.email}</div>
                </span>
              </label>
            ))}
          </fieldset>
          <button type="submit" className="btn btn-primary btn-block">Continue</button>
        </form>
      </div>
    </main>
  );
}