"use client";

import Link from "next/link";
import { instagramUrl } from "@/lib/brand";
import { Arrow, Logo } from "./brand";
import { useMessages } from "./locale-provider";

export default function Footer() {
  const { common, nav, footer } = useMessages();
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div><Logo homeLabel={common.home} /><p>{footer.byPlayers}<br />{footer.love}</p></div>
        <div className="footer-links"><Link href="/services">{nav.app}</Link><Link href="/projects">{nav.training}</Link><Link href="/news">{nav.news}</Link><Link href="/about">{nav.story}</Link><Link href="/privacy-notice">{footer.privacyNotice}</Link></div>
        <a href={instagramUrl} className="social-link">{footer.follow} <Arrow diagonal /><span>@vamos_football_fitness</span></a>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Vamos Football Fitness</span><span>{footer.madeFor}</span><Link href="/admin">{footer.signIn} <Arrow diagonal /></Link></div>
    </footer>
  );
}
