"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo, Arrow } from "./brand";
import { ButtonLink } from "./ui";

const links = [
  { href: "/services", label: "The app" },
  { href: "/projects", label: "Training" },
  { href: "/news", label: "Latest updates" },
  { href: "/about", label: "Our story" },
];

export default function Nav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="wrap nav-inner" aria-label="Main navigation">
        <Logo onClick={() => setMenuOpen(false)} />
        <div className="desktop-nav">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>)}
        </div>
        <ButtonLink href="/#download" className="nav-cta" onClick={() => setMenuOpen(false)}>Get the app <Arrow diagonal /></ButtonLink>
        <button type="button" className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? "Close menu" : "Open menu"}>
          <span className={menuOpen ? "open" : ""} /><span className={menuOpen ? "open" : ""} />
        </button>
      </nav>
      {menuOpen && <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">{links.map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined}>{link.label}<Arrow diagonal /></Link>)}<ButtonLink href="/#download" onClick={() => setMenuOpen(false)}>Get the app <Arrow /></ButtonLink></nav>}
    </header>
  );
}
