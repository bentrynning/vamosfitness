"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { Arrow, FootballMark, Logo } from "@/app/components/brand";
import LanguageSwitcher from "@/app/components/language-switcher";
import { useLocale, useMessages } from "@/app/components/locale-provider";
import { Button, Eyebrow, FormMessage } from "@/app/components/ui";
import { cn } from "@/lib/cn";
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
    <aside className="flex flex-row flex-wrap items-center gap-3 border-b border-line px-5 py-4.5 tablet:sticky tablet:top-0 tablet:h-svh tablet:flex-col tablet:flex-nowrap tablet:items-stretch tablet:gap-2 tablet:overflow-y-auto tablet:overscroll-contain tablet:border-b-0 tablet:border-r tablet:px-6 tablet:py-8">
      <Logo homeLabel={common.home} className="mr-auto tablet:mr-0" />
      <SidebarHeading className="tablet:mt-13.5">{text.workspace}</SidebarHeading>
      {contentTypes.map((contentType) => (
        <SidebarLink key={contentType.name} href={`/admin/collections/${contentType.name}`} active={activeCollection === contentType.name}>
          {locale === "sv" ? contentType.labelSv : contentType.label}
        </SidebarLink>
      ))}
      <SidebarHeading className="tablet:mt-6">{siteEditor.navigation}</SidebarHeading>
      <SidebarLink href="/admin/site-content/hero" active={activeSection === "hero"}>{siteEditor.heroNav}</SidebarLink>
      <SidebarLink href="/admin/site-content/app" active={activeSection === "app"}>{siteEditor.appNav}</SidebarLink>
      <SidebarLink href="/admin/site-content/privacy" active={activeSection === "privacy"}>{siteEditor.privacyNav}</SidebarLink>
      <FootballMark motion="orbit" className="-ml-10 mt-auto hidden size-37.5 min-h-0 shrink opacity-[0.08] tablet:block" />
      <div className="flex w-full flex-row flex-wrap pt-5 items-center justify-between gap-3.5 tablet:flex-col tablet:flex-nowrap tablet:items-start tablet:justify-start tablet:gap-2.5">
        <Link href="/" className="flex gap-5 text-[11px] text-muted tablet:text-[12px]">{text.viewWebsite} <Arrow diagonal /></Link>
        <Button variant="text" className="min-h-9 text-[11px] tablet:text-[12px]" onClick={handleLogout} disabled={signingOut}>{signingOut ? text.signingOut : text.signOut}</Button>
        {error && <FormMessage tone="error">{text[error]}</FormMessage>}
        <LanguageSwitcher />
      </div>
    </aside>
  );
}

function SidebarHeading({ className, ...props }: ComponentProps<"p">) {
  return <Eyebrow className={cn("mb-3 hidden text-[9px] text-muted tablet:block", className)} {...props} />;
}

function SidebarLink({ active, className, ...props }: ComponentProps<typeof Link> & { active: boolean }) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn("rounded-control p-2 text-[11px] text-muted aria-[current=page]:bg-accent/8 aria-[current=page]:text-accent tablet:px-3.5 tablet:py-3 tablet:text-[13px]", className)}
      {...props}
    />
  );
}
