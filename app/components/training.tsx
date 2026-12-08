import Image from "next/image";
import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { Arrow, FootballMark } from "./brand";

export default function Training({ locale }: { locale: Locale }) {
  const { trainingCards: text } = getMessages(locale);
  return (
    <div className="training-grid">
      <Link href="/projects#football-fitness" className="training-tile">
        <Image src="/images/football-player.jpg" alt={text.imageAlt} fill sizes="(max-width: 760px) 100vw, 40vw" />
        <span className="tile-number">{text.pitchNumber}</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div><h3>{text.pitchTitle}</h3><p>{text.pitchCopy}</p></div>
      </Link>
      <Link href="/projects#strength" className="training-tile tile-strength">
        <span className="tile-number">{text.strengthNumber}</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div className="tile-art"><FootballMark /></div>
        <div><h3>{text.strengthTitle}</h3><p>{text.strengthCopy}</p></div>
      </Link>
      <Link href="/projects#your-level" className="training-tile tile-agility">
        <span className="tile-number">{text.levelNumber}</span><span className="tile-arrow"><Arrow diagonal /></span>
        <div className="tile-art" />
        <div><h3>{text.levelTitle}</h3><p>{text.levelCopy}</p></div>
      </Link>
    </div>
  );
}
