"use client";

import type { ComponentProps, ReactNode } from "react";
import { useMessages } from "@/app/components/locale-provider";
import { Eyebrow } from "@/app/components/ui";
import { cn } from "@/lib/cn";
import type { SiteSection } from "@/lib/site-content";
import AdminSidebar from "./admin-sidebar";

export function AdminShell({ activeCollection, activeSection, children }: {
  activeCollection?: string;
  activeSection?: SiteSection;
  children: ReactNode;
}) {
  const { admin: text } = useMessages();
  return (
    <div className="grid min-h-svh grid-cols-1 tablet:grid-cols-[210px_minmax(0,1fr)] laptop:grid-cols-[238px_minmax(0,1fr)]">
      <AdminSidebar activeCollection={activeCollection} activeSection={activeSection} />
      <main className="min-w-0 px-5 pb-15 pt-6.25 tablet:px-[clamp(25px,5vw,85px)] tablet:pb-17.5 tablet:pt-9.5">
        <div className="flex justify-between gap-5 border-b border-line pb-6.25 text-[10px] text-muted">
          <span>{text.contentSpace}</span>
          <span className="text-accent">{text.keepMoving}</span>
        </div>
        {children}
      </main>
    </div>
  );
}

export function AdminHeader({ eyebrow, title, intro, action }: {
  eyebrow: ReactNode;
  title: ReactNode;
  intro: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3.75 pb-7.5 pt-8 phone:flex-row tablet:items-center tablet:justify-between tablet:gap-6.25 tablet:pt-11.75">
      <div>
        <Eyebrow className="text-accent">{eyebrow}</Eyebrow>
        <h1 className="mt-3.5 text-[38px] font-extrabold uppercase leading-[0.95] wrap-anywhere tablet:text-[clamp(44px,5vw,76px)] [&_em]:text-accent">{title}</h1>
        <p className="mt-3.25 text-[13px] text-muted">{intro}</p>
      </div>
      {action}
    </div>
  );
}

export function EditorPanel({ className, ...props }: ComponentProps<"form">) {
  return <form className={cn("flex scroll-mt-6 flex-col gap-5.75 rounded-panel border border-line bg-surface p-5 tablet:p-7.5", className)} {...props} />;
}

export function PanelTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("hyphens-auto text-[34px] font-extrabold uppercase wrap-anywhere [&_em]:text-accent max-[360px]:[&_em]:block", className)} {...props} />;
}

export function StatusBadge({ live, inverse = false, children }: { live: boolean; inverse?: boolean; children: ReactNode }) {
  return (
    <span className={cn(
      "rounded-control px-2 py-1 text-[9px] uppercase tracking-wider",
      inverse ? cn("bg-background", live ? "text-accent" : "text-foreground") : live ? "bg-accent/10 text-accent" : "bg-foreground/6 text-muted",
    )}>
      {children}
    </span>
  );
}

export function SummaryStat({ label, value, highlight = false }: { label: ReactNode; value: ReactNode; highlight?: boolean }) {
  return (
    <div className="pb-5 pt-4.5 [&+&]:border-l [&+&]:border-line [&+&]:pl-4 tablet:[&+&]:pl-6 max-[360px]:[&+&]:pl-2.5">
      <dt className="text-[10px] uppercase tracking-[0.16em] text-muted">{label}</dt>
      <dd className={cn("mt-1.5 font-heading text-[34px] font-extrabold italic leading-none tablet:text-[44px]", highlight && "text-accent")}>{value}</dd>
    </div>
  );
}
