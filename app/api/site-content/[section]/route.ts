import { getSession } from "@/lib/auth";
import { processHeroImage, type ProcessedHeroImage } from "@/lib/hero-image";
import { appPageFieldLimits, heroImageMaxBytes, isAppPageCopy, isHeroCopy, isPrivacyContent, isSiteSection, privacyContentLimit } from "@/lib/site-content";
import { saveAppPageContent, saveHeroContent, savePrivacyContent } from "@/lib/site-content-server";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ section: string }> };

// Generous upper bounds: a character can take several bytes once JSON and UTF-8 encoded.
const appPageMaxBytes = Object.values(appPageFieldLimits).reduce((total, limit) => total + limit, 0) * 12 + 10_000;
const maxRequestBytes = {
  hero: heroImageMaxBytes + 100_000,
  app: appPageMaxBytes,
  privacy: privacyContentLimit * 12 + 10_000,
};

export async function PUT(request: Request, { params }: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { section } = await params;
  if (!isSiteSection(section)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const length = request.headers.get("content-length");
  if (length && /^\d+$/.test(length) && Number(length) > maxRequestBytes[section]) {
    return NextResponse.json({ error: section === "hero" ? "imageTooLarge" : "invalidContent" }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalidContent" }, { status: 400 });
  }
  const rawContent = form.get("content");
  if (typeof rawContent !== "string") {
    return NextResponse.json({ error: "invalidContent" }, { status: 400 });
  }

  let content: unknown;
  try {
    content = JSON.parse(rawContent);
  } catch {
    return NextResponse.json({ error: "invalidContent" }, { status: 400 });
  }

  if (section === "privacy") {
    if (!isPrivacyContent(content)) {
      return NextResponse.json({ error: "invalidContent" }, { status: 400 });
    }
    await savePrivacyContent(content);
    return NextResponse.json({ ok: true });
  }

  if (section === "app") {
    if (!isAppPageCopy(content)) {
      return NextResponse.json({ error: "invalidContent" }, { status: 400 });
    }
    await saveAppPageContent(content);
    return NextResponse.json({ ok: true });
  }

  if (!isHeroCopy(content)) {
    return NextResponse.json({ error: "invalidContent" }, { status: 400 });
  }
  const file = form.get("image");
  const resetImage = form.get("resetImage") === "true";
  if ((file !== null && !(file instanceof File)) || (resetImage && file !== null)) {
    return NextResponse.json({ error: "invalidImage" }, { status: 400 });
  }

  let image: ProcessedHeroImage | null | undefined;
  if (resetImage) {
    image = null;
  } else if (file instanceof File) {
    const result = await processHeroImage(file);
    if ("error" in result) return NextResponse.json(result, { status: 400 });
    image = result.image;
  }
  const imageVersion = await saveHeroContent(content, image);
  return NextResponse.json({ ok: true, imageVersion });
}
