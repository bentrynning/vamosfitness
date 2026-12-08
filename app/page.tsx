import Image from "next/image";
import { Arrow, FootballMark } from "./components/brand";
import { ButtonLink } from "./components/ui";
import Download from "./components/download";
import Training from "./components/training";
import AppFeature from "./components/app-feature";
import Updates from "./components/updates";
import { getPublishedPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await getPublishedPosts(3);

  return (
    <>
      <section className="hero">
        <div className="hero-image"><Image src="/images/football-player.jpg" alt="Football player training on the pitch, striking through the ball" fill preload sizes="(max-width: 760px) 100vw, 60vw" /></div>
        <div className="wrap hero-content">
          <p className="eyebrow"><span className="status-dot" /> FOOTBALL FITNESS. ANYTIME. ANYWHERE.</p>
          <h1>THE WORK<br />BEHIND<br />YOUR <em>GAME.</em></h1>
          <p className="hero-copy">Talent is a starting point. The rest is training.<br />Football-specific workouts, built by players.<br />Made for your next level.</p>
          <div className="hero-actions"><ButtonLink href="#download">Get the Vamos app <Arrow diagonal /></ButtonLink><ButtonLink href="/projects" variant="text">Explore training <Arrow /></ButtonLink></div>
          <p className="hero-footnote"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m5 8 2 2 4-4"/></svg> Free to download <span>·</span> iOS & Android</p>
          <div className="hero-stamp"><span>BY PLAYERS</span><FootballMark /><span>FOR PLAYERS</span></div>
          <div className="hero-caption">THE BEAUTIFUL GAME. THE WORK BEHIND IT.<span className="hero-index">01 / VAMOS</span></div>
        </div>
      </section>
      <div className="training-strip" aria-label="Football-specific training for every level">
        <span>BUILT FOR FOOTBALL</span><FootballMark /><span>FROM EASY TO ELITE</span><FootballMark /><span>TRAIN YOUR WAY</span><FootballMark /><span>GO AGAIN. GO FURTHER.</span>
      </div>
      <section className="wrap intro">
        <div><p className="eyebrow">NOT JUST FIT. FOOTBALL FIT.</p><h2>THE GAME ASKS MORE.<br /><em>SO DO YOU.</em></h2></div>
        <div className="intro-copy"><p>The first sprint. The last tackle. The moment that makes the difference. Train for all of it with football-specific programs designed by Swedish elite players and coaches.</p><ButtonLink href="/about" variant="text">This is Vamos <Arrow diagonal /></ButtonLink></div>
      </section>
      <section className="wrap section training-section">
        <div className="section-heading"><div><p className="eyebrow">PUT THE WORK IN</p><h2>YOUR GAME.<br />YOUR <em className="accent">NEXT LEVEL.</em></h2></div><ButtonLink href="/projects" variant="text">Find your focus <Arrow diagonal /></ButtonLink></div>
        <Training />
      </section>
      <AppFeature />
      <section className="wrap section">
        <div className="section-heading"><div><p className="eyebrow">STRAIGHT FROM VAMOS</p><h2>FRESH FROM<br /><em>THE TRAINING GROUND.</em></h2></div><ButtonLink href="/news" variant="text">All updates <Arrow diagonal /></ButtonLink></div>
        <Updates posts={posts} />
      </section>
      <Download />
    </>
  );
}
