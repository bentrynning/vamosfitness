import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getMessages, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Arrow, FootballMark } from "./brand";

export default function Training({ locale }: { locale: Locale }) {
  const { trainingCards: text } = getMessages(locale);
  return (
    <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-4.5 max-tablet:grid-cols-[1fr] max-tablet:gap-3">
      <TrainingTile href="/projects#football-fitness" number={text.pitchNumber} title={text.pitchTitle} copy={text.pitchCopy}>
        <Image className="object-cover brightness-55 saturate-35 transition-transform duration-700 ease-out-expo group-hover:scale-105 max-tablet:object-[50%_35%]" src="/images/football-player.jpg" alt={text.imageAlt} fill sizes="(max-width: 760px) 100vw, 40vw" />
      </TrainingTile>
      <TrainingTile href="/projects#strength" number={text.strengthNumber} title={text.strengthTitle} copy={text.strengthCopy} className="bg-[oklch(0.255_0.025_68)]">
        <TileArt><FootballMark className="absolute -right-15 -top-6.25 size-62.5" /></TileArt>
      </TrainingTile>
      <TrainingTile href="/projects#your-level" number={text.levelNumber} title={text.levelTitle} copy={text.levelCopy} className="bg-[oklch(0.23_0.015_100)]">
        <TileArt className="bg-[repeating-linear-gradient(125deg,transparent_0_27px,oklch(0.77_0.164_70/0.3)_28px_29px,transparent_30px_56px)]" />
      </TrainingTile>
    </div>
  );
}

function TrainingTile({ href, number, title, copy, className, children }: {
  href: string;
  number: string;
  title: string;
  copy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn("group relative flex min-h-82.5 flex-col justify-end overflow-hidden bg-surface p-7 after:absolute after:inset-0 after:bg-[linear-gradient(0deg,oklch(0.12_0.005_75/0.95),transparent_90%)] after:content-[''] max-laptop:min-h-77.5 max-laptop:p-6 max-tablet:min-h-66.25", className)}>
      {children}
      <span className="absolute left-7 top-6.25 z-1 text-[12px] text-accent">{number}</span>
      <span className="absolute right-6.25 top-6.25 z-1 text-accent"><Arrow diagonal /></span>
      <div className="relative z-1">
        <h3 className="mb-3 text-[36px] uppercase leading-none max-laptop:text-[31px] max-tablet:text-[36px]">{title}</h3>
        <p className="max-w-[29ch] text-[16px] text-[oklch(0.84_0.01_85)] max-tablet:max-w-[36ch]">{copy}</p>
      </div>
    </Link>
  );
}

function TileArt({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cn("pointer-events-none absolute inset-0 z-1 opacity-26", className)}>{children}</div>;
}
