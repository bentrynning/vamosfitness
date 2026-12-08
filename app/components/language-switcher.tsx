"use client";

import { setLocale } from "@/app/actions/locale";
import { useLocale, useMessages } from "./locale-provider";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const { common } = useMessages();

  return (
    <form action={setLocale} className="language-switcher" aria-label={common.language}>
      <button type="submit" name="locale" value="en" lang="en" aria-label="English" aria-pressed={locale === "en"}>EN</button>
      <button type="submit" name="locale" value="sv" lang="sv" aria-label="Svenska" aria-pressed={locale === "sv"}>SV</button>
    </form>
  );
}
