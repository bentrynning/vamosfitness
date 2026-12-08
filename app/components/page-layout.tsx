import type { ComponentProps, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Arrow } from "./brand";
import { ButtonLink, Eyebrow } from "./ui";

type ContainerTag = "div" | "section" | "article" | "nav";

export function Container({ as: Tag = "div", className, ...props }: HTMLAttributes<HTMLElement> & { as?: ContainerTag }) {
  return <Tag className={cn("mx-auto w-[min(1280px,calc(100%-112px))] max-laptop:w-[calc(100%-64px)] max-tablet:w-[calc(100%-40px)]", className)} {...props} />;
}

/** A page section with the standard vertical rhythm. `tight` drops the top spacing. */
export function Section({ tight = false, className, ...props }: HTMLAttributes<HTMLElement> & { tight?: boolean }) {
  return <Container as="section" className={cn(tight ? "pb-25.5 pt-1.25 max-tablet:pb-16" : "py-25.5 max-tablet:py-16", className)} {...props} />;
}

export function SectionTitle({ eyebrow, children, className }: { eyebrow: ReactNode; children: ReactNode; className?: string }) {
  return (
    <>
      <Eyebrow className="mb-4.5 text-accent">{eyebrow}</Eyebrow>
      <h2 className={cn("text-[clamp(44px,4.5vw,64px)] font-bold uppercase leading-[0.98] max-tablet:text-[46px]", className)}>{children}</h2>
    </>
  );
}

export function SectionHeading({ eyebrow, title, action }: {
  eyebrow: ReactNode;
  title: ReactNode;
  action: { href: string; label: ReactNode; variant?: "text" | "outline" };
}) {
  return (
    <div className="mb-12 flex items-end justify-between gap-7.5 max-tablet:mb-7.5 max-tablet:items-start max-tablet:gap-5 max-phone:flex-col">
      <div className="min-w-0"><SectionTitle eyebrow={eyebrow} className="max-phone:wrap-anywhere">{title}</SectionTitle></div>
      <ButtonLink href={action.href} variant={action.variant ?? "text"} className="max-tablet:gap-2 max-tablet:pt-0 max-tablet:text-[11px]">{action.label} <Arrow diagonal /></ButtonLink>
    </div>
  );
}

export function PageHeading({ eyebrow, title, intro, children }: { eyebrow: ReactNode; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <Container as="section" className="pb-13.5 pt-19.5 max-tablet:pb-9.5 max-tablet:pt-13.75">
      <Eyebrow className="text-accent">{eyebrow}</Eyebrow>
      <h1 className="mt-6 max-w-212.5 text-[clamp(64px,7vw,104px)] font-extrabold uppercase leading-[0.92] max-tablet:text-[clamp(48px,15vw,66px)]">{title}</h1>
      {intro && <p className="mt-6.25 max-w-[52ch] text-[18px] text-muted max-tablet:text-[16px]">{intro}</p>}
      {children}
    </Container>
  );
}

/** A numbered row: index, title, then copy plus optional actions. */
export function DetailRow({ as: Tag = "section", id, index, title, copy, children }: {
  as?: "section" | "div";
  id?: string;
  index: number;
  title: ReactNode;
  copy: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Tag id={id} className="grid grid-cols-[80px_1fr_1.2fr] gap-10 border-t border-line py-11.25 max-tablet:grid-cols-[30px_1fr] max-tablet:gap-x-3.75 max-tablet:gap-y-5.5 max-tablet:py-7.5">
      <span className="text-[12px] text-accent">{String(index + 1).padStart(2, "0")}</span>
      <h2 className="text-[38px] uppercase leading-none max-tablet:text-[34px]">{title}</h2>
      <div className="max-tablet:col-start-2">
        <p className="max-w-[52ch] text-[16px] text-muted">{copy}</p>
        {children}
      </div>
    </Tag>
  );
}

export function Article({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <Container as="article" className={cn("max-w-190 pb-25 pt-16.25 max-tablet:pt-8.75", className)} {...props} />;
}

export function ArticleTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("mb-8.75 mt-6.25 text-[clamp(45px,6vw,76px)] leading-[1.05] wrap-anywhere", className)} {...props} />;
}
