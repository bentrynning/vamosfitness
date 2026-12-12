import { expect, mock, test } from "bun:test";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { NextRequest } from "next/server";

test("news create and edit persist direct Instagram media and reject post-page URLs", async () => {
  if (process.env.RUN_INSTAGRAM_PERSISTENCE_FIXTURE === "1") {
    await verifyPersistence();
    return;
  }
  // Isolate module mocks so they cannot affect other tests.
  const result = Bun.spawn({
    cmd: [process.execPath, "test", import.meta.path],
    env: { ...process.env, RUN_INSTAGRAM_PERSISTENCE_FIXTURE: "1" },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [exitCode, stdout, stderr] = await Promise.all([result.exited, new Response(result.stdout).text(), new Response(result.stderr).text()]);
  if (exitCode !== 0) throw new Error(`Persistence fixture failed:\n${stdout}\n${stderr}`);
});

async function verifyPersistence() {
  const client = createClient({ url: ":memory:" });
  const db = drizzle(client);
  const getSession = mock(async () => ({ userId: 1, email: "fixture@example.invalid" }));
  mock.module("@/lib/auth", () => ({ getSession }));
  mock.module("@/db", () => ({ db }));

  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const { POST } = await import("./[type]/route");
    const { GET, PATCH } = await import("./[type]/[id]/route");
    const path = "http://localhost/api/collections/posts";
    const input = {
      title: "Test update",
      slug: "test-update",
      content: "Test article",
      published: true,
      instagramMediaUrl: "https://scontent.cdninstagram.com/photo.jpg",
    };
    const request = (method: string, url: string, data: typeof input) =>
      new NextRequest(url, { method, body: JSON.stringify(data), headers: { "Content-Type": "application/json" } });

    const context = { params: Promise.resolve({ type: "posts" }) };
    const created = await POST(request("POST", path, input), context);
    expect(created.status).toBe(201);
    const { id } = await created.json();
    const itemPath = `${path}/${id}`;
    const item = { params: Promise.resolve({ type: "posts", id: String(id) }) };
    const storedUrl = async () => (await (await GET(new NextRequest(itemPath), item)).json()).data.instagramMediaUrl;
    expect(await storedUrl()).toBe(input.instagramMediaUrl);

    const invalid = { ...input, instagramMediaUrl: "https://www.instagram.com/reel/TestReel/" };
    expect((await POST(request("POST", path, invalid), context)).status).toBe(400);
    expect((await PATCH(request("PATCH", itemPath, invalid), item)).status).toBe(400);
    expect(await storedUrl()).toBe(input.instagramMediaUrl);

    const video = { ...input, instagramMediaUrl: "https://video.fbcdn.net/video.mp4?signature=test" };
    expect((await PATCH(request("PATCH", itemPath, video), item)).status).toBe(200);
    expect(await storedUrl()).toBe(video.instagramMediaUrl);
    expect((await PATCH(request("PATCH", itemPath, { ...input, instagramMediaUrl: "" }), item)).status).toBe(200);
    expect(await storedUrl()).toBe("");
    expect(getSession).toHaveBeenCalled();
  } finally {
    client.close();
  }
}
