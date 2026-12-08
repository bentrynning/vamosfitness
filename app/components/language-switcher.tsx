"use client";

import { setLocale } from "@/app/actions/locale";
import { cn } from "@/lib/cn";
import { useLocale, useMessages } from "./locale-provider";
import { Button } from "./ui";

const options = [
  { value: "en", label: "English", short: "EN" },
  { value: "sv", label: "Svenska", short: "SV" },
] as const;

export default function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const { common } = useMessages();

  return (
    <form action={setLocale} className={cn("inline-flex shrink-0 items-stretch", className)} aria-label={common.language}>
      {options.map(option => (
        <Button
          key={option.value}
          size="sm"
          variant={locale === option.value ? "primary" : "text"}
          type="submit"
          name="locale"
          value={option.value}
          lang={option.value}
          aria-label={option.label}
          aria-pressed={locale === option.value}
          className={cn(
            "min-h-10.5 min-w-10.5 rounded-none px-0 py-0 font-bold first:rounded-l-control last:rounded-r-control not-first:border-l-0",
            locale === option.value
              ? "border-accent hover:border-accent-hover"
              : "border-line text-muted hover:bg-surface hover:text-foreground hover:no-underline",
          )}
        >
          {option.short}
        </Button>
      ))}
    </form>
  );
}
