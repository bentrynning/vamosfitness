"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Logo, Arrow } from "./brand";
import { ButtonLink } from "./ui";
import LanguageSwitcher from "./language-switcher";
import { Container } from "./page-layout";
import { useMessages } from "./locale-provider";

export default function Nav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { common, nav } = useMessages();
  const links = [
    { href: "/services", label: nav.app },
    { href: "/projects", label: nav.training },
    { href: "/news", label: nav.news },
    { href: "/instagram", label: nav.instagram },
    { href: "/about", label: nav.story },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background">
      <Container as="nav" className="flex h-23 items-center justify-between gap-6 max-tablet:h-19 max-tablet:gap-4" aria-label={nav.main}>
        <Logo homeLabel={common.home} onClick={() => setMenuOpen(false)} />
        <div className="mx-auto flex gap-8 max-laptop:hidden">
          {links.map(link => <DesktopLink key={link.href} href={link.href} active={pathname === link.href}>{link.label}</DesktopLink>)}
        </div>
        <div className="flex shrink-0 items-center gap-6 max-tablet:ml-auto max-tablet:gap-4">
          <ButtonLink href="/#download" className="min-h-10.5 px-4.5 py-2 text-[12px] max-tablet:gap-2.5 max-tablet:px-3 max-tablet:text-[11px] max-tablet:[&_svg]:size-3.75 max-phone:hidden" onClick={() => setMenuOpen(false)}>{nav.getApp} <Arrow /></ButtonLink>
        </div>
        <button type="button" className="hidden h-10 w-7 flex-col justify-center gap-1.5 border-0 bg-transparent p-0.5 max-laptop:flex" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? nav.closeMenu : nav.openMenu}>
          <MenuLine className={menuOpen ? "translate-y-[3.5px] rotate-45" : undefined} />
          <MenuLine className={menuOpen ? "translate-y-[-3.5px] -rotate-45" : undefined} />
        </button>
      </Container>
      {menuOpen && (
        <nav id="mobile-nav" className="hidden flex-col gap-1.25 border-t border-line px-5 pb-6.25 pt-2.5 max-laptop:flex" aria-label={nav.mobile}>
          {links.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined} className="flex items-center justify-between py-3.75 text-[16px]">
              {link.label}<Arrow diagonal />
            </Link>
          ))}
          <ButtonLink href="/#download" className="mt-2.5" onClick={() => setMenuOpen(false)}>{nav.getApp} <Arrow /></ButtonLink>
          <LanguageSwitcher className="mt-3 self-start" />
        </nav>
      )}
    </header>
  );
}

function DesktopLink({ active, ...props }: ComponentProps<typeof Link> & { active: boolean }) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className="text-[14px] text-muted decoration-accent underline-offset-8 transition-colors duration-180 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline"
      {...props}
    />
  );
}

function MenuLine({ className }: { className?: string }) {
  return <span className={cn("block h-px w-6 bg-foreground transition-transform duration-200", className)} />;
}
