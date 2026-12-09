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
    <main style={{ maxWidth: 420, margin: "80px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1>Ajaia Docs</h1>
      <p>Demo login: pick a seeded user to continue.</p>
      {error && <p style={{ color: "crimson" }}>Invalid user. Please try again.</p>}
      <form action={login} style={{ display: "grid", gap: 12 }}>
        {allUsers.map((u) => (
          <label key={u.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12 }}>
            <input type="radio" name="userId" value={u.id} required /> {u.name}
            <div style={{ color: "#666", fontSize: 13 }}>{u.email}</div>
          </label>
        ))}
        <button type="submit" style={{ padding: 10 }}>Continue</button>
      </form>
    </main>
  );
}