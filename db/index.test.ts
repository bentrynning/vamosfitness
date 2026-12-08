/// <reference types="bun-types" />

import { afterEach, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const originalEnv = {
  DATABASE_URL: process.env.DATABASE_URL,
  DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN,
  NODE_ENV: process.env.NODE_ENV,
};
let importId = 0;

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

async function openDatabase(url: string, nodeEnv: string) {
  Object.assign(process.env, { DATABASE_URL: url, DATABASE_AUTH_TOKEN: "test-token", NODE_ENV: nodeEnv });
  const dbModule: typeof import("./index") = await import(`./index.ts?test=${importId++}`);
  return dbModule.db.$client;
}

function temporaryDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "vamos-db-test-"));
  const path = join(directory, "test.db");
  return {
    path,
    cleanup() {
      for (const suffix of ["", "-shm", "-wal"]) rmSync(path + suffix, { force: true });
      rmdirSync(directory);
    },
  };
}

test("local development applies SQLite tuning before the client is used", async () => {
  const temporary = temporaryDatabase();
  try {
    const client = await openDatabase(`file:${temporary.path}`, "development");
    try {
      const journal = await client.execute("PRAGMA journal_mode");
      const cache = await client.execute("PRAGMA cache_size");
      expect(journal.rows[0].journal_mode).toBe("wal");
      expect(cache.rows[0].cache_size).toBe(-100000);
    } finally {
      client.close();
    }
  } finally {
    temporary.cleanup();
  }
});

test("production file databases are not tuned or migrated at startup", async () => {
  const temporary = temporaryDatabase();
  try {
    const client = await openDatabase(`file:${temporary.path}`, "production");
    try {
      const journal = await client.execute("PRAGMA journal_mode");
      const tables = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table'");
      expect(journal.rows[0].journal_mode).toBe("delete");
      expect(tables.rows).toHaveLength(0);
    } finally {
      client.close();
    }
  } finally {
    temporary.cleanup();
  }
});

test("remote databases receive no initialization queries in development or production", async () => {
  let requests = 0;
  const statements: string[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      requests++;
      const body: { requests: { type: string; stmt?: { sql: string } }[] } = await request.json();
      return Response.json({
        results: body.requests.map(entry => {
          if (entry.type === "close") return { type: "ok", response: { type: "close" } };
          if (entry.type !== "execute" || !entry.stmt) throw new Error("Unexpected database request");
          statements.push(entry.stmt.sql);
          return {
            type: "ok",
            response: {
              type: "execute",
              result: { cols: [{ name: "answer" }], rows: [[{ type: "integer", value: "1" }]], affected_row_count: 0 },
            },
          };
        }),
      });
    },
  });
  try {
    for (const [nodeEnv, url] of [
      ["development", `libsql://127.0.0.1:${server.port}?tls=0`],
      ["production", `http://127.0.0.1:${server.port}`],
    ]) {
      const requestsBefore = requests;
      const client = await openDatabase(url, nodeEnv);
      try {
        await Bun.sleep(100);
        expect(requests).toBe(requestsBefore);
        const result = await client.execute("SELECT 1 AS answer");
        expect(result.rows[0].answer).toBe(1);
      } finally {
        client.close();
      }
    }
    expect(statements).toEqual(["SELECT 1 AS answer", "SELECT 1 AS answer"]);
  } finally {
    server.stop(true);
  }
});

test("committed migrations initialize a new database and can be reapplied", () => {
  const temporary = temporaryDatabase();
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = Bun.spawnSync({
        cmd: [process.execPath, "run", "db:migrate"],
        env: {
          ...process.env,
          DATABASE_URL: `file:${temporary.path}`,
          DATABASE_AUTH_TOKEN: "",
          NODE_ENV: "test",
        },
        stdout: "pipe",
        stderr: "pipe",
      });
      if (result.exitCode !== 0) {
        throw new Error(`Migration failed:\n${result.stdout.toString()}\n${result.stderr.toString()}`);
      }
    }
    const database = new Database(temporary.path, { readonly: true });
    try {
      const tables = database.query("SELECT name FROM sqlite_master WHERE type = 'table'").all();
      expect(tables).toContainEqual({ name: "users" });
      expect(tables).toContainEqual({ name: "content_items" });
      expect(database.query("SELECT COUNT(*) AS count FROM __drizzle_migrations").get()).toEqual({ count: 1 });
    } finally {
      database.close();
    }
  } finally {
    temporary.cleanup();
  }
});

test("the migration configuration selects Turso for remote databases", async () => {
  const url = "libsql://database.example.invalid";
  Object.assign(process.env, { DATABASE_URL: url, DATABASE_AUTH_TOKEN: "test-token" });
  const config: typeof import("../drizzle.config") = await import(`../drizzle.config.ts?test=${importId++}`);
  expect(config.default).toMatchObject({ dialect: "turso", dbCredentials: { url, authToken: "test-token" } });
});
