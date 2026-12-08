import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";

export async function getPublishedPosts(limit?: number) {
  const query = db.select().from(contentItems)
    .where(and(eq(contentItems.type, "posts"), eq(contentItems.published, true)))
    .orderBy(desc(contentItems.createdAt), desc(contentItems.id));
  return limit ? query.limit(limit) : query;
}
