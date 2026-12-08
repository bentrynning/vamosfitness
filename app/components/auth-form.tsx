"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Arrow, FootballMark, Logo } from "./brand";
import { Button, Eyebrow, FieldLabel, FormMessage, Input } from "./ui";
import LanguageSwitcher from "./language-switcher";
import { useLocale, useMessages } from "./locale-provider";
import { translateApiError } from "@/lib/i18n";

type AuthError = { type: "api"; message: string } | { type: "setupFailed" | "loginFailed" | "connectionError" };

export default function AuthForm({ mode }: { mode: "login" | "setup" }) {
  const router = useRouter();
  const setup = mode === "setup";
  const locale = useLocale();
  const { auth: text, common } = useMessages();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError | null>(null);
  const [loading, setLoading] = useState(false);
  const errorMessage = error ? error.type === "api" ? translateApiError(error.message, locale) : text[error.type] : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
        if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
          setError({ type: "api", message: data.error });
        } else {
          setError({ type: setup ? "setupFailed" : "loginFailed" });
        }
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError({ type: "connectionError" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-svh grid-cols-1 tablet:grid-cols-2">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-accent p-6.25 text-background tablet:p-10 laptop:px-15 laptop:py-12.5">
        <Logo homeLabel={common.home} inverse />
        <FootballMark motion="orbit" className="absolute -right-25 top-1/4 hidden size-107.5 text-background opacity-[0.13] tablet:block" />
        <h2 className="relative mt-25 hidden text-[clamp(60px,6vw,96px)] font-extrabold uppercase leading-[0.92] tablet:block">{text.brandFirst}<br />{text.brandSecond}<br />{text.brandThird && <>{text.brandThird} </>}<em>{text.brandAccent}</em></h2>
        <p className="mt-12.5 hidden text-[12px] tablet:block">{text.workspace}</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-6.25 pb-17.5 pt-12.5 tablet:px-10 tablet:py-15">
        <div className="w-full max-w-92.5">
          <LanguageSwitcher className="mb-8 ml-auto flex w-fit" />
          <Eyebrow className="text-[13px] text-muted">{text.access}</Eyebrow>
          <h1 className="my-4.5 text-[48px] uppercase leading-none">{setup ? text.setupHeading : text.loginHeading}</h1>
          <p className="text-[13px] text-muted">{setup ? text.setupCopy : text.loginCopy}</p>
          <form onSubmit={handleSubmit} className="mt-8.75 flex flex-col gap-5.25">
            <div><FieldLabel htmlFor="email">{text.email}</FieldLabel><Input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
            <div><FieldLabel htmlFor="password">{setup ? text.setupPassword : text.password}</FieldLabel><Input id="password" name="password" type="password" autoComplete={setup ? "new-password" : "current-password"} required minLength={setup ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></div>
            {error && <FormMessage tone="error">{errorMessage}</FormMessage>}
            <Button type="submit" disabled={loading}>{loading ? (setup ? text.creating : text.signingIn) : (setup ? text.createAccount : text.signIn)}<Arrow /></Button>
          </form>
          <AuthFootnote>{setup ? <>{text.alreadySetup} <Link href="/admin/login">{text.signInLink}</Link></> : <>{text.firstTime} <Link href="/admin/setup">{text.setupLink}</Link></>}</AuthFootnote>
          <AuthFootnote><Link href="/">{text.back}</Link></AuthFootnote>
        </div>
      </main>
    </div>
  );
}

function AuthFootnote({ children }: { children: React.ReactNode }) {
  return <div className="mt-6.25 text-center text-[12px] text-muted [&_a]:text-foreground">{children}</div>;
}
