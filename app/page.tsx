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

export const dynamic = "force-dynamic";

export default async function Home() {
  const [posts, locale] = await Promise.all([getPublishedPosts(3), getLocale()]);
  const { home: text } = getMessages(locale);

  return (
    <>
      <section className="hero">
        <div className="hero-image"><Image src="/images/football-player.jpg" alt={text.imageAlt} fill preload sizes="(max-width: 760px) 100vw, 60vw" /></div>
        <div className="wrap hero-content">
          <p className="eyebrow"><span className="status-dot" /> {text.eyebrow}</p>
          <h1>{text.heroFirst}<br />{text.heroSecond}<br />{text.heroThird} <em>{text.heroAccent}</em></h1>
          <p className="hero-copy">{text.copyFirst}<br />{text.copySecond}<br />{text.copyThird}</p>
          <div className="hero-actions"><ButtonLink href="#download">{text.getApp} <Arrow diagonal /></ButtonLink><ButtonLink href="/projects" variant="text">{text.explore} <Arrow /></ButtonLink></div>
          <p className="hero-footnote"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m5 8 2 2 4-4"/></svg> {text.free} <span>·</span> iOS & Android</p>
          <div className="hero-stamp"><span>{text.byPlayers}</span><FootballMark /><span>{text.forPlayers}</span></div>
          <div className="hero-caption">{text.caption}<span className="hero-index">01 / VAMOS</span></div>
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
