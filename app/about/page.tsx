import Image from "next/image";
import Download from "../components/download";
import { ButtonLink } from "../components/ui";
import { Arrow } from "../components/brand";
import { instagramUrl } from "@/lib/brand";

export const metadata = {
  title: "Our story",
  description: "By players, for players. Discover the football experience behind Vamos and training designed by professional fitness coach Jimmy Högberg.",
};

export default function AboutPage() {
  return (
    <>
      <section className="wrap page-heading"><p className="eyebrow">BY PLAYERS. FOR PLAYERS.</p><h1>FOOTBALL IS THE WHY.<br /><em className="accent">YOU ARE THE REASON.</em></h1><p>A love of football. A belief in putting in the work. A way to bring purposeful training to more players.</p></section>
      <section className="wrap section story-section">
        <div className="story-photo"><Image src="/images/football-training.jpg" alt="Coach guiding young football players through a training session" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div className="story-copy"><p className="eyebrow">THE EXPERIENCE BEHIND THE APP</p><h2>REAL FOOTBALL.<br /><em>REAL PURPOSE.</em></h2><p>Vamos Football Fitness was designed by Swedish elite football players and coaches to make football-specific physical training available to players of every level.</p><p>The programs were created by professional fitness coach Jimmy Högberg, drawing on experience with premier and national teams in Sweden, Brazil and Estonia, and with players from youth to professional level.</p><p>Because ambition deserves a starting point, wherever you play.</p></div>
      </section>
      <section className="wrap quote"><blockquote>&ldquo;Football actions are an essential part of the beautiful game. Sprinting, dribbling, shooting and tackling are all actions that need to be performed explosively and with quality during the whole match.&rdquo;</blockquote><cite>Jimmy Högberg<span>Professional fitness coach & educator</span></cite></section>
      <section id="contact" className="wrap section"><div className="section-heading"><div><p className="eyebrow">KEEP THE CONVERSATION GOING</p><h2>SEE YOU <em className="accent">PITCH-SIDE.</em></h2></div><ButtonLink href={instagramUrl} variant="outline">Connect on Instagram <Arrow diagonal /></ButtonLink></div><p className="muted">Training inspiration, app news and the Vamos community. Follow @vamos_football_fitness.</p></section>
      <Download />
    </>
  );
}
