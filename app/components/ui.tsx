import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "text" | "danger";
type Size = "md" | "sm" | "adaptive";

const buttonBase = "inline-flex items-center justify-center gap-5 rounded-control border border-transparent font-semibold disabled:cursor-wait disabled:opacity-55 [&_svg]:shrink-0 motion-safe:transition-colors motion-safe:duration-180 motion-safe:[&>[data-arrow]]:transition-transform motion-safe:[&>[data-arrow]]:duration-200 motion-safe:[&>[data-arrow]]:ease-out-expo motion-safe:hover:[&:not(:disabled)>[data-arrow]]:translate-x-0.75";

const buttonVariants: Record<Variant, string> = {
  primary: "bg-accent text-background hover:bg-accent-hover",
  outline: "border-line bg-transparent text-foreground hover:border-foreground/35 hover:bg-foreground/8",
  text: "bg-transparent px-0 text-foreground decoration-accent/60 underline-offset-4 hover:text-accent hover:underline",
  danger: "border-line bg-transparent text-danger hover:bg-danger/10",
};

const buttonSizes: Record<Size, string> = {
  md: "min-h-12 px-5.75 py-3.25 text-[13px]",
  sm: "min-h-8.5 px-3 py-1.75 text-[11px]",
  adaptive: "min-h-10 whitespace-nowrap px-3 py-2.5 text-[11px] tablet:min-h-12 tablet:whitespace-normal tablet:px-5.75 tablet:py-3.25 tablet:text-[13px]",
};

type ButtonStyle = { variant?: Variant; size?: Size };

function buttonClass({ variant = "primary", size = "md" }: ButtonStyle, className?: string) {
  return cn(buttonBase, buttonSizes[size], buttonVariants[variant], className);
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & ButtonStyle) {
  return <button className={buttonClass({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}

const inputBase = "w-full min-h-12 rounded-control border border-line bg-surface px-3.5 py-3 text-[14px] text-foreground outline-none transition-colors duration-180 focus:border-accent";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputBase, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputBase, "resize-y leading-[1.7]", className)} {...props} />;
}

export function FieldLabel({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mb-2.25 block text-[12px] text-label", className)} {...props} />;
}

export function Checkbox({ children, className, ...props }: Omit<ComponentProps<"input">, "type"> & { children: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-2.75 text-[13px]", className)}>
      <input type="checkbox" className="size-4.25 accent-accent" {...props} />
      {children}
    </label>
  );
}

export function Eyebrow({ as: Tag = "p", className, ...props }: ComponentProps<"p"> & { as?: "p" | "span" }) {
  return <Tag className={cn("text-[12px] font-semibold uppercase tracking-[0.16em]", className)} {...props} />;
}

export function Hint({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-[14px] leading-normal text-muted", className)} {...props} />;
}

export function FormMessage({ tone, className, ...props }: ComponentProps<"p"> & { tone: "error" | "success" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn("text-[13px]", tone === "error" ? "text-error" : "text-accent", className)}
      {...props}
    />
  );
}

export function ButtonGroup({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap gap-3", className)} {...props} />;
}

export function Accent({ className, ...props }: ComponentProps<"em">) {
  return <em className={cn("text-accent", className)} {...props} />;
}
