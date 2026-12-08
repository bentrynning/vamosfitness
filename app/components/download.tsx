import type { ReactNode } from "react";
import { appStoreUrl, googlePlayUrl } from "@/lib/brand";
import { getMessages, type Locale } from "@/lib/i18n";
import { FootballMark } from "./brand";
import { Container } from "./page-layout";
import { Eyebrow } from "./ui";

export function StoreLinks({ locale }: { locale: Locale }) {
  const { download: text } = getMessages(locale);
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      <StoreLink href={appStoreUrl} label={text.appStoreLabel} prefix={text.appStorePrefix} store="App Store">
        <path fill="currentColor" d="M17 0c.3 2-1.6 4.7-4.1 4.9C12.5 2.6 14.8.2 17 0ZM21 20c-.6 1.5-2.8 5-4.5 5-1.2 0-1.6-.8-3.5-.8s-2.4.8-3.6.8C7.2 25 3 19.3 3 14c0-4.3 2.7-6.7 5.3-6.7 1.6 0 2.8.9 3.8.9 1 0 2.6-1 4.4-1 1.7 0 3.3.8 4.3 2.1-3.8 2.2-3.3 7.7.2 9.2Z"/>
      </StoreLink>
      <StoreLink href={googlePlayUrl} label={text.googlePlayLabel} prefix={text.googlePlayPrefix} store="Google Play">
        <g fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 2v24l19-12L3 2Z"/><path d="m3 2 13 16M3 26 16 10"/></g>
      </StoreLink>
    </div>
  );
}

function StoreLink({ href, label, prefix, store, children }: { href: string; label: string; prefix: string; store: string; children: ReactNode }) {
  return (
    <a href={href} aria-label={label} className="inline-flex items-center gap-2.75 rounded-[5px] border border-foreground/30 bg-background px-4 py-2.25 text-foreground hover:border-foreground/60 hover:bg-surface motion-safe:transition-colors motion-safe:duration-180 max-tablet:px-3">
      <svg className="h-6.75 w-6" viewBox="0 0 24 28" aria-hidden="true">{children}</svg>
      <span className="text-[20px] font-medium leading-[1.1] max-tablet:text-[18px]">
        <small className="block text-[10px] font-normal leading-normal">{prefix}</small>{store}
      </span>
    </a>
  );
}

export default function Download({ locale }: { locale: Locale }) {
  const { download: text } = getMessages(locale);
  return (
    <section id="download" className="group/download overflow-hidden bg-accent text-background">
      <Container className="flex items-center justify-between gap-10 py-19.5 max-tablet:relative max-tablet:py-13.75">
        <div className="max-tablet:z-1">
          <Eyebrow>{text.eyebrow}</Eyebrow>
          <h2 className="my-5.5 text-[clamp(70px,7.5vw,110px)] font-extrabold leading-[0.9] max-tablet:text-[74px]">{text.heading}<br />{text.headingLead} <em>{text.headingAccent}</em></h2>
          <p className="text-[16px]">{text.copyFirst}<br />{text.copySecond}</p>
          <StoreLinks locale={locale} />
          <small className="mt-3.5 block text-[12px] opacity-75">{text.note}</small>
        </div>
        <FootballMark className="size-[min(31vw,380px)] rotate-[-15deg] text-background opacity-90 max-tablet:absolute max-tablet:-right-25 max-tablet:top-0 max-tablet:size-70 max-tablet:opacity-8" />
      </Container>
    </section>
  );
}
