import { getSession } from "@/lib/auth";
import { isSiteSection } from "@/lib/site-content";
import { getHeroContent, getPrivacyContent } from "@/lib/site-content-server";
import { notFound, redirect } from "next/navigation";
import { HeroEditor, PrivacyEditor } from "./site-content-client";

export default async function SiteContentPage({ params }: { params: Promise<{ section: string }> }) {
  if (!await getSession()) redirect("/admin/login");

  const { section } = await params;
  if (!isSiteSection(section)) notFound();

  return section === "hero"
    ? <HeroEditor initial={await getHeroContent()} />
    : <PrivacyEditor initial={await getPrivacyContent()} />;
}
