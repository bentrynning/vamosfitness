"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo, Arrow } from "./brand";
import { ButtonLink } from "./ui";
import LanguageSwitcher from "./language-switcher";
import { useMessages } from "./locale-provider";

export default function Nav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { common, nav } = useMessages();
  const links = [
    { href: "/services", label: nav.app },
    { href: "/projects", label: nav.training },
    { href: "/news", label: nav.news },
    { href: "/about", label: nav.story },
  ];

  return (
    <header className="site-header">
      <nav className="wrap nav-inner" aria-label={nav.main}>
        <Logo homeLabel={common.home} onClick={() => setMenuOpen(false)} />
        <div className="desktop-nav">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>)}
        </div>
        <ButtonLink href="/#download" className="nav-cta" onClick={() => setMenuOpen(false)}>{nav.getApp} <Arrow diagonal /></ButtonLink>
        <LanguageSwitcher />
        <button type="button" className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? nav.closeMenu : nav.openMenu}>
          <span className={menuOpen ? "open" : ""} /><span className={menuOpen ? "open" : ""} />
        </button>
      </nav>
      {menuOpen && <nav id="mobile-nav" className="mobile-nav" aria-label={nav.mobile}>{links.map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined}>{link.label}<Arrow diagonal /></Link>)}<ButtonLink href="/#download" onClick={() => setMenuOpen(false)}>{nav.getApp} <Arrow /></ButtonLink></nav>}
    </header>
  );
}
