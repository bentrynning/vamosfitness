import Image from "next/image";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { getMessages, type Locale } from "@/lib/i18n";
import { Arrow, FootballMark } from "./brand";
import { Container, SectionTitle } from "./page-layout";
import { Accent, ButtonLink } from "./ui";

export default function AppFeature({ locale }: { locale: Locale }) {
  const { appFeature: text } = getMessages(locale);
  return (
    <section className="overflow-hidden bg-surface">
      <Container className="grid grid-cols-[1fr_1fr] items-center gap-22.5 py-20 max-laptop:gap-10 max-tablet:grid-cols-[1fr] max-tablet:gap-8.75 max-tablet:pb-15 max-tablet:pt-11.25">
        <div className="relative flex min-h-125 items-center justify-center max-tablet:min-h-105">
          <FootballMark motion="orbit" className="absolute size-110 opacity-13 max-tablet:size-82.5" />
          <AppScreen className="w-55 -rotate-6 max-laptop:w-47.5 max-tablet:w-45" src="/images/app-workout.png" alt={text.workoutAlt} width={392} height={696} sizes="220px" />
          <AppScreen className="z-2 -ml-8.75 w-52.5 transform-[rotate(7deg)_translateY(36px)] max-laptop:w-45 max-tablet:w-43" src="/images/app-exercises.png" alt={text.exercisesAlt} width={392} height={696} sizes="210px" />
        </div>
        <div>
          <SectionTitle eyebrow={text.eyebrow}>{text.heading}<br />{text.headingLead} <Accent>{text.headingAccent}</Accent></SectionTitle>
          <p className="mt-6 max-w-[40ch] text-[17px] text-muted">{text.copy}</p>
          <ul className="my-6.5 list-none p-0">
            {text.features.map(feature => <li key={feature} className="flex gap-3 border-b border-line py-3.25 text-[16px]"><span className="text-accent"><Arrow diagonal /></span> {feature}</li>)}
          </ul>
          <ButtonLink href="/#download">{text.link} <Arrow diagonal /></ButtonLink>
        </div>
      </Container>
    </section>
  );
}

function AppScreen({ className, alt, ...props }: ComponentProps<typeof Image>) {
  return <Image className={cn("z-1 h-auto rounded-[20px] shadow-[0_25px_70px_oklch(0.08_0.005_70/0.4)]", className)} alt={alt} {...props} />;
}
