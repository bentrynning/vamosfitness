"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Arrow, FootballMark, Logo } from "@/app/components/brand";
import LanguageSwitcher from "@/app/components/language-switcher";
import { useLocale, useMessages } from "@/app/components/locale-provider";
import { Button } from "@/app/components/ui";
import { contentTypes } from "@/lib/content-types";
import type { SiteSection } from "@/lib/site-content";

export default function AdminSidebar({ activeCollection, activeSection }: {
  activeCollection?: string;
  activeSection?: SiteSection;
}) {
  const router = useRouter();
  const locale = useLocale();
  const { admin: text, common, siteEditor } = useMessages();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<"signOutFailed" | "signOutConnectionError" | null>(null);

  async function handleLogout() {
    setSigningOut(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("signOutFailed");
        return;
      }
      router.push("/admin/login");
      router.refresh();
    } catch {
      setError("signOutConnectionError");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside className="admin-sidebar">
      <Logo homeLabel={common.home} />
      <p className="eyebrow">{text.workspace}</p>
      {contentTypes.map((contentType) => (
        <Link key={contentType.name} href={`/admin/collections/${contentType.name}`} aria-current={activeCollection === contentType.name ? "page" : undefined}>
          {locale === "sv" ? contentType.labelSv : contentType.label}
        </Link>
      ))}
      <p className="eyebrow sidebar-subheading">{siteEditor.navigation}</p>
      <Link href="/admin/site-content/hero" aria-current={activeSection === "hero" ? "page" : undefined}>{siteEditor.heroNav}</Link>
      <Link href="/admin/site-content/privacy" aria-current={activeSection === "privacy" ? "page" : undefined}>{siteEditor.privacyNav}</Link>
      <FootballMark className="sidebar-mark" />
      <div className="sidebar-bottom">
        <Link href="/">{text.viewWebsite} <Arrow diagonal /></Link>
        <Button variant="text" onClick={handleLogout} disabled={signingOut}>{signingOut ? text.signingOut : text.signOut}</Button>
        {error && <p className="form-error" role="alert">{text[error]}</p>}
        <LanguageSwitcher />
      </div>
    </aside>
  );
}
