import Image from "next/image";
import { Arrow, FootballMark } from "./components/brand";
import { Fragment, type ComponentProps } from "react";
import { Accent, ButtonLink, Eyebrow } from "./components/ui";
import { Container, Section, SectionHeading, SectionTitle } from "./components/page-layout";
import { cn } from "@/lib/cn";
import Download from "./components/download";
import Training from "./components/training";
import AppFeature from "./components/app-feature";
import Updates from "./components/updates";
import { getPublishedPosts } from "@/lib/posts";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getHeroField, type HeroField } from "@/lib/site-content";
import { getHeroContent } from "@/lib/site-content-server";

export default async function Home() {
  const [posts, locale, hero] = await Promise.all([getPublishedPosts(3), getLocale(), getHeroContent()]);
  const { home: text } = getMessages(locale);
  const field = (name: HeroField) => getHeroField(hero.copy, name, locale);
  const headline = field("headline");
  const accent = field("accent");
  const description = field("description");
  const eyebrow = field("eyebrow");
  const primaryButton = field("primaryButton");
  const secondaryButton = field("secondaryButton");
  const footnote = field("footnote");
  const stampTop = field("stampTop");
  const stampBottom = field("stampBottom");
  const caption = field("caption");
  const imageAlt = field("imageAlt");

  return (
    <>
      <section className="relative min-h-182.5 overflow-hidden max-laptop:min-h-172.5 max-tablet:min-h-193.75">
        <div className="absolute inset-y-0 left-[43%] right-0 overflow-hidden after:absolute after:inset-0 after:bg-[linear-gradient(90deg,var(--background),transparent_35%),linear-gradient(0deg,var(--background),transparent_35%)] after:content-[''] min-[1600px]:right-[calc((100vw-1500px)/2)] max-tablet:left-[18%] max-tablet:opacity-65 max-tablet:after:bg-[linear-gradient(90deg,var(--background),transparent_85%),linear-gradient(0deg,var(--background)_2%,transparent_65%)]">
          <Image className="object-cover object-[50%_37%] brightness-72 saturate-40 max-tablet:object-[50%_15%]" src={hero.imageVersion ? `/api/hero-image?v=${hero.imageVersion}` : "/images/football-player.jpg"} alt={imageAlt.text} lang={imageAlt.language} fill preload unoptimized={Boolean(hero.imageVersion)} sizes="(max-width: 760px) 100vw, 60vw" />
        </div>
        <Container className="relative pb-35 pt-17.75 max-tablet:pt-17">
          <Eyebrow className="flex items-center gap-2.5 text-accent motion-safe:animate-enter max-[360px]:text-[11px]">
            <span className="size-1.5 rounded-full bg-accent shadow-[0_0_0_4px_oklch(0.77_0.164_70/0.1)]" /> <span className="min-w-0 wrap-anywhere" lang={eyebrow.language}>{eyebrow.text}</span>
          </Eyebrow>
          <h1 className="mb-6.25 mt-7.25 max-w-[min(720px,calc(100%-130px))] whitespace-pre-line text-[clamp(88px,8.6vw,130px)] font-extrabold uppercase leading-[0.87] tracking-[-0.015em] wrap-anywhere motion-safe:animate-enter-delayed max-laptop:text-[98px] max-tablet:mt-8 max-tablet:max-w-full max-tablet:text-[clamp(62px,20vw,100px)]">
            <span lang={headline.language}>{headline.text}</span>{accent.text && <> <Accent lang={accent.language}>{accent.text}</Accent></>}
          </h1>
          <p className="max-w-95 whitespace-pre-line text-[16px] text-[oklch(0.76_0.01_80)] wrap-anywhere motion-safe:animate-enter-late max-tablet:mt-7 max-tablet:max-w-[320px] max-tablet:text-[15px]" lang={description.language}>{description.text}</p>
          <div className="mt-7.25 flex flex-wrap items-center gap-7 motion-safe:animate-enter-late max-tablet:gap-5.5 max-[360px]:flex-col max-[360px]:items-start max-[360px]:gap-1.25">
            {primaryButton.text && <HeroAction href="#download" lang={primaryButton.language}>{primaryButton.text} <Arrow diagonal /></HeroAction>}
            {secondaryButton.text && <HeroAction href="/projects" variant="text" lang={secondaryButton.language}>{secondaryButton.text} <Arrow /></HeroAction>}
          </div>
          <p className="mt-5.75 flex flex-wrap items-center gap-2.25 text-[13px] text-muted motion-safe:animate-enter-late [&_span]:min-w-0 [&_span]:max-w-full [&_span]:wrap-anywhere">
            <svg className="text-accent" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m5 8 2 2 4-4"/></svg> <span lang={footnote.language}>{footnote.text}</span> <span>·</span> iOS & Android
          </p>
          <div className="absolute right-0 top-11.25 flex size-26.25 rotate-12 flex-col items-center justify-center gap-1 rounded-full border border-foreground/35 max-tablet:hidden">
            <StampText lang={stampTop.language}>{stampTop.text}</StampText>
            <FootballMark motion="ball" className="size-9.75" />
            <StampText lang={stampBottom.language}>{stampBottom.text}</StampText>
          </div>
          <div className="absolute bottom-16 right-0 flex max-w-[45%] items-center gap-4.5 text-[12px] text-foreground wrap-anywhere before:h-px before:w-8.75 before:shrink-0 before:bg-accent before:content-[''] max-tablet:bottom-8.75 max-tablet:left-0 max-tablet:right-auto max-tablet:max-w-full max-tablet:text-[11px]">
            <span className="min-w-0" lang={caption.language}>{caption.text}</span>
            <span className="ml-2.5 shrink-0 text-accent">01 / VAMOS</span>
          </div>
        </Container>
      </section>
      <div className="flex items-center justify-center gap-[clamp(24px,4vw,70px)] overflow-hidden whitespace-nowrap bg-accent px-6 py-5 text-background max-laptop:gap-7.5 max-tablet:justify-start max-tablet:gap-6.25 max-tablet:px-5 max-tablet:py-3.75" aria-label={text.stripLabel}>
        {text.strip.map((item, index) => (
          <Fragment key={item}>
            {index > 0 && <FootballMark className="size-5.25 text-background" />}
            <span className="font-heading text-[23px] font-bold uppercase italic max-laptop:text-[20px]">{item}</span>
          </Fragment>
        ))}
      </div>
      <Container as="section" className="grid grid-cols-[1.1fr_1fr] gap-30 pb-21.25 pt-23.75 max-laptop:gap-15 max-tablet:grid-cols-[1fr] max-tablet:gap-7.5 max-tablet:py-16.25">
        <div><SectionTitle eyebrow={text.introEyebrow}>{text.introHeading}<br /><em>{text.introAccent}</em></SectionTitle></div>
        <div className="self-center">
          <p className="max-w-[48ch] text-[18px] text-muted max-tablet:text-[16px]">{text.introCopy}</p>
          <ButtonLink href="/about" variant="text" className="mt-3.75">{text.introLink} <Arrow diagonal /></ButtonLink>
        </div>
      </Container>
      <Section tight>
        <SectionHeading eyebrow={text.trainingEyebrow} title={<>{text.trainingHeading}<br />{text.trainingLead} <Accent>{text.trainingAccent}</Accent></>} action={{ href: "/projects", label: text.trainingLink }} />
        <Training locale={locale} />
      </Section>
      <AppFeature locale={locale} />
      <Section>
        <SectionHeading eyebrow={text.newsEyebrow} title={<>{text.newsHeading}<br /><em>{text.newsAccent}</em></>} action={{ href: "/news", label: text.allUpdates }} />
        <Updates posts={posts} locale={locale} />
      </Section>
      <Download locale={locale} />
    </>
  );
}

function HeroAction({ className, ...props }: ComponentProps<typeof ButtonLink>) {
  return <ButtonLink className={cn("max-w-full wrap-anywhere max-tablet:gap-3.75 max-tablet:text-[12px]", className)} {...props} />;
}

function StampText(props: ComponentProps<"span">) {
  return <span className="max-w-[90%] text-center text-[7px] font-semibold leading-none tracking-[0.16em] wrap-anywhere" {...props} />;
}
