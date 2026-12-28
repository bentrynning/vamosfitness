import { getSession } from "@/lib/auth";
import { isSiteSection } from "@/lib/site-content";
import { getAppPageContent, getHeroContent, getPrivacyContent } from "@/lib/site-content-server";
import { notFound, redirect } from "next/navigation";
import { AppPageEditor, HeroEditor, PrivacyEditor } from "./site-content-client";

export default async function SiteContentPage({ params }: { params: Promise<{ section: string }> }) {
  if (!await getSession()) redirect("/admin/login");

  const { section } = await params;
  if (!isSiteSection(section)) notFound();

  switch (section) {
    case "hero":
      return <HeroEditor initial={await getHeroContent()} />;
    case "app":
      return <AppPageEditor initial={await getAppPageContent()} />;
    case "privacy":
      return <PrivacyEditor initial={await getPrivacyContent()} />;
  }
}
