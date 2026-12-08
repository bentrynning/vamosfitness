import Image from "next/image";
import { Arrow, FootballMark } from "./brand";
import { ButtonLink } from "./ui";

export default function AppFeature() {
  return (
    <section className="app-section">
      <div className="wrap app-inner">
        <div className="app-visual">
          <FootballMark />
          <Image className="app-screen" src="/images/app-workout.png" alt="Official Vamos app preview showing the football fitness workout screen" width={392} height={696} sizes="220px" />
          <Image className="app-screen app-screen-secondary" src="/images/app-exercises.png" alt="Official Vamos app preview showing guided push-up instructions and exercise timer" width={392} height={696} sizes="210px" />
        </div>
        <div className="app-copy">
          <p className="eyebrow">YOUR POCKET-SIZED TRAINING PARTNER</p>
          <h2>BIG AMBITION.<br />ONE <em className="accent">APP.</em></h2>
          <p>No guesswork. Just a plan, clear instructions, and the motivation to keep showing up. On the pitch, in the gym, wherever you put in the work.</p>
          <ul className="feature-list">
            <li><span><Arrow diagonal /></span> Four-week programs with progress tracking</li>
            <li><span><Arrow diagonal /></span> Guided exercises, from easy to elite</li>
            <li><span><Arrow diagonal /></span> Training you can adapt to your own goals</li>
          </ul>
          <ButtonLink href="/#download">Meet your training partner <Arrow diagonal /></ButtonLink>
        </div>
      </div>
    </section>
  );
}
