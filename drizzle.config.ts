import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:local.db";
const local = url === ":memory:" || url.toLowerCase().startsWith("file:");
const paths = { schema: "./db/schema.ts", out: "./drizzle" };

export default defineConfig(local
  ? { ...paths, dialect: "sqlite", dbCredentials: { url } }
  : { ...paths, dialect: "turso", dbCredentials: { url, authToken: process.env.DATABASE_AUTH_TOKEN } });
