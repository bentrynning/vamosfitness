import { getHeroImage } from "@/lib/site-content-server";

export async function GET(request: Request) {
  const image = await getHeroImage();
  if (!image) return new Response("Not found", { status: 404 });

  const requestedVersion = new URL(request.url).searchParams.get("v");
  return new Response(new Uint8Array(Buffer.from(image.base64, "base64")), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": requestedVersion === image.version
        ? "public, max-age=31536000, immutable"
        : "no-store",
    },
  });
}
