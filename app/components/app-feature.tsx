import Image from "next/image";
import { getMessages, type Locale } from "@/lib/i18n";
import { Arrow, FootballMark } from "./brand";
import { ButtonLink } from "./ui";

export default function AppFeature({ locale }: { locale: Locale }) {
  const { appFeature: text } = getMessages(locale);
  return (
    <section className="app-section">
      <div className="wrap app-inner">
        <div className="app-visual">
          <FootballMark />
          <Image className="app-screen" src="/images/app-workout.png" alt={text.workoutAlt} width={392} height={696} sizes="220px" />
          <Image className="app-screen app-screen-secondary" src="/images/app-exercises.png" alt={text.exercisesAlt} width={392} height={696} sizes="210px" />
        </div>
        <div className="app-copy">
          <p className="eyebrow">{text.eyebrow}</p>
          <h2>{text.heading}<br />{text.headingLead} <em className="accent">{text.headingAccent}</em></h2>
          <p>{text.copy}</p>
          <ul className="feature-list">
            {text.features.map(feature => <li key={feature}><span><Arrow diagonal /></span> {feature}</li>)}
          </ul>
          <ButtonLink href="/#download">{text.link} <Arrow diagonal /></ButtonLink>
        </div>
      </div>
    </section>
  );
}
