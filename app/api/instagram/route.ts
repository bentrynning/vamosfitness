import { NextRequest, NextResponse } from "next/server";
import { getInstagramFeed, InstagramFeedError } from "@/lib/instagram-feed";

export async function GET(request: NextRequest) {
  try {
    const feed = await getInstagramFeed(request.nextUrl.searchParams.get("after") ?? undefined);
    return NextResponse.json(feed, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300" } });
  } catch (error) {
    if (!(error instanceof InstagramFeedError)) throw error;
    if (error.code === "unavailable") console.error("Instagram feed request failed:", error.code);
    return NextResponse.json({ error: error.code }, {
      status: error.code === "invalid_cursor" ? 400 : 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
