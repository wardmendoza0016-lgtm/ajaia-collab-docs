import { config } from "dotenv";
config({ path: ".env.local" });
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "./schema";

const db = drizzle(neon(process.env.DATABASE_URL!));

async function main() {
  await db
    .insert(users)
    .values([
      { email: "alice@ajaia.test", name: "Alice Owner" },
      { email: "bob@ajaia.test", name: "Bob Collaborator" },
      { email: "carol@ajaia.test", name: "Carol Reviewer" },
    ])
    .onConflictDoNothing();
  console.log("Seeded users");
}
main();