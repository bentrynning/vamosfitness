import Image from "next/image";
import Link from "next/link";
import { Arrow, FootballMark } from "./brand";

export default function Training() {
  return (
    <div className="training-grid">
      <Link href="/projects#football-fitness" className="training-tile">
        <Image src="/images/football-player.jpg" alt="Footballer striking the ball on an outdoor pitch" fill sizes="(max-width: 760px) 100vw, 40vw" />
        <span className="tile-number">01 / ON THE PITCH</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div><h3>Football fitness</h3><p>Build the physical foundation your game demands.</p></div>
      </Link>
      <Link href="/projects#strength" className="training-tile tile-strength">
        <span className="tile-number">02 / BUILD YOUR BASE</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div className="tile-art"><FootballMark /></div>
        <div><h3>Strength & control</h3><p>Put in the work behind stronger, more confident movement.</p></div>
      </Link>
      <Link href="/projects#your-level" className="training-tile tile-agility">
        <span className="tile-number">03 / MAKE IT YOURS</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div className="tile-art" />
        <div><h3>Your next level</h3><p>From your first session to elite ambition. Find your starting point.</p></div>
      </Link>
    </div>
  );
}
