"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { instagramUrl } from "@/lib/brand";
import { Arrow, Logo } from "./brand";
import { useMessages } from "./locale-provider";
import { Container } from "./page-layout";
import LanguageSwitcher from "./language-switcher";

export default function Footer() {
  const { common, nav, footer } = useMessages();
  return (
    <footer className="pt-14">
      <Container className="grid grid-cols-[1fr_1fr_1fr] gap-10 pb-12 max-tablet:grid-cols-[1fr_1fr] max-tablet:gap-7.5 max-tablet:pb-8.75 max-phone:grid-cols-2">
        <div><Logo homeLabel={common.home} /><p className="mt-5.5 text-[15px] text-muted">{footer.byPlayers}<br />{footer.love}</p></div>
        <div className="grid grid-cols-[1fr_1fr] content-start gap-5 pt-3 text-[15px] text-muted max-tablet:gap-x-3 max-tablet:gap-y-4.5 max-phone:grid-cols-[minmax(0,1fr)]">
          <FooterLink href="/services">{nav.app}</FooterLink>
          <FooterLink href="/projects">{nav.training}</FooterLink>
          <FooterLink href="/news">{nav.news}</FooterLink>
          <FooterLink href="/instagram">{nav.instagram}</FooterLink>
          <FooterLink href="/about">{nav.story}</FooterLink>
          <FooterLink href="/privacy-notice">{footer.privacyNotice}</FooterLink>
          <FooterLink href="/deleteaccount">{footer.deleteAccount}</FooterLink>
        </div>
        <a href={instagramUrl} className="grid grid-cols-[1fr_20px] content-start gap-x-5 gap-y-2.5 justify-self-end pt-3 text-[15px] max-tablet:col-span-full max-tablet:justify-self-start">
          {footer.follow} <Arrow diagonal className="text-accent" />
          <span className="col-span-full text-[13px] text-muted">@vamos_football_fitness</span>
        </a>
      </Container>
      <Container className="flex justify-between gap-5 border-t border-line py-5.75 text-[13px] text-muted max-tablet:flex-wrap max-tablet:gap-3.75 max-tablet:text-[12px]">
        <span>© {new Date().getFullYear()} Vamos Football Fitness</span>
        <span className="max-tablet:hidden">{footer.madeFor}</span>
        <div className="ml-auto flex items-center gap-5 max-phone:ml-0">
          <LanguageSwitcher />
          <Link href="/admin" className="flex items-center gap-2 whitespace-nowrap hover:text-accent">{footer.signIn} <Arrow diagonal className="size-3" /></Link>
        </div>
      </Container>
    </footer>
  );
}

function FooterLink(props: ComponentProps<typeof Link>) {
  return <Link className="hover:text-accent max-phone:wrap-anywhere" {...props} />;
}
