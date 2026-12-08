import Image from "next/image";
import { Arrow, FootballMark } from "./components/brand";
import { ButtonLink } from "./components/ui";
import Download from "./components/download";
import Training from "./components/training";
import AppFeature from "./components/app-feature";
import Updates from "./components/updates";
import { getPublishedPosts } from "@/lib/posts";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getHeroField, type HeroField } from "@/lib/site-content";
import { getHeroContent } from "@/lib/site-content-server";

export const dynamic = "force-dynamic";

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
      <section className="hero">
        <div className="hero-image"><Image src={hero.imageVersion ? `/api/hero-image?v=${hero.imageVersion}` : "/images/football-player.jpg"} alt={imageAlt.text} lang={imageAlt.language} fill preload unoptimized={Boolean(hero.imageVersion)} sizes="(max-width: 760px) 100vw, 60vw" /></div>
        <div className="wrap hero-content">
          <p className="eyebrow"><span className="status-dot" /> <span lang={eyebrow.language}>{eyebrow.text}</span></p>
          <h1><span lang={headline.language}>{headline.text}</span>{accent.text && <> <em lang={accent.language}>{accent.text}</em></>}</h1>
          <p className="hero-copy" lang={description.language}>{description.text}</p>
          <div className="hero-actions">{primaryButton.text && <ButtonLink href="#download" lang={primaryButton.language}>{primaryButton.text} <Arrow diagonal /></ButtonLink>}{secondaryButton.text && <ButtonLink href="/projects" variant="text" lang={secondaryButton.language}>{secondaryButton.text} <Arrow /></ButtonLink>}</div>
          <p className="hero-footnote"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m5 8 2 2 4-4"/></svg> <span lang={footnote.language}>{footnote.text}</span> <span>·</span> iOS & Android</p>
          <div className="hero-stamp"><span lang={stampTop.language}>{stampTop.text}</span><FootballMark /><span lang={stampBottom.language}>{stampBottom.text}</span></div>
          <div className="hero-caption"><span lang={caption.language}>{caption.text}</span><span className="hero-index">01 / VAMOS</span></div>
        </div>
      </section>
      <div className="training-strip" aria-label={text.stripLabel}>
        <span>{text.strip[0]}</span><FootballMark /><span>{text.strip[1]}</span><FootballMark /><span>{text.strip[2]}</span><FootballMark /><span>{text.strip[3]}</span>
      </div>
      <section className="wrap intro">
        <div><p className="eyebrow">{text.introEyebrow}</p><h2>{text.introHeading}<br /><em>{text.introAccent}</em></h2></div>
        <div className="intro-copy"><p>{text.introCopy}</p><ButtonLink href="/about" variant="text">{text.introLink} <Arrow diagonal /></ButtonLink></div>
      </section>
      <section className="wrap section training-section">
        <div className="section-heading"><div><p className="eyebrow">{text.trainingEyebrow}</p><h2>{text.trainingHeading}<br />{text.trainingLead} <em className="accent">{text.trainingAccent}</em></h2></div><ButtonLink href="/projects" variant="text">{text.trainingLink} <Arrow diagonal /></ButtonLink></div>
        <Training locale={locale} />
      </section>
      <AppFeature locale={locale} />
      <section className="wrap section">
        <div className="section-heading"><div><p className="eyebrow">{text.newsEyebrow}</p><h2>{text.newsHeading}<br /><em>{text.newsAccent}</em></h2></div><ButtonLink href="/news" variant="text">{text.allUpdates} <Arrow diagonal /></ButtonLink></div>
        <Updates posts={posts} locale={locale} />
      </section>
      <Download locale={locale} />
    </>
  );
}
