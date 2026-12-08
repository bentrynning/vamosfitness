import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const client = createClient({
  url: process.env.DATABASE_URL ?? "file:local.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

if (process.env.NODE_ENV === "development" && client.protocol === "file") {
  await client.execute("PRAGMA busy_timeout = 5000;");
  await client.execute("PRAGMA journal_mode = WAL;");
  await client.execute("PRAGMA synchronous = NORMAL;");
  await client.execute("PRAGMA cache_size = -100000;");
  await client.execute("PRAGMA foreign_keys = true;");
  await client.execute("PRAGMA temp_store = memory;");
}

export const db = drizzle(client, { schema });
