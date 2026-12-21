import Link from "next/link";
import { Arrow } from "@/app/components/brand";
import { Article, ArticleTitle } from "@/app/components/page-layout";
import { ButtonLink, Eyebrow } from "@/app/components/ui";
import { contactEmail } from "@/lib/brand";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.deleteAccountTitle, description: metadata.deleteAccountDescription };
}

export default async function DeleteAccountPage() {
  const { metadata, deleteAccount: copy } = getMessages(await getLocale());
  const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(copy.emailSubject)}`;
  const emailLink = <a href={mailto} className="text-accent underline underline-offset-4">{contactEmail}</a>;

  return (
    <Article>
      <Eyebrow className="text-accent">{copy.eyebrow}</Eyebrow>
      <ArticleTitle>{metadata.deleteAccountTitle}</ArticleTitle>
      <p className="text-[18px] text-muted max-tablet:text-[16px]">{copy.intro}</p>

      <h2 className="mb-5 mt-12 text-[32px] uppercase leading-none">{copy.stepsTitle}</h2>
      <ol className="grid list-decimal gap-3 pl-6 text-[16px] text-muted marker:text-accent">
        {copy.steps.map(step => {
          const [before, after] = step.split("{email}");
          return <li key={step}>{before}{after !== undefined && <>{emailLink}{after}</>}</li>;
        })}
      </ol>
      <ButtonLink href={mailto} className="mt-8">{copy.emailAction} <Arrow diagonal /></ButtonLink>

      <h2 className="mb-5 mt-12 text-[32px] uppercase leading-none">{copy.deletedTitle}</h2>
      <ul className="grid list-disc gap-3 pl-6 text-[16px] text-muted marker:text-accent">
        {copy.deleted.map(item => <li key={item}>{item}</li>)}
      </ul>

      <h2 className="mb-5 mt-12 text-[32px] uppercase leading-none">{copy.retainedTitle}</h2>
      <p className="text-[16px] text-muted">{copy.retained}</p>

      <Link href="/privacy-notice" className="mt-12 inline-flex items-center gap-2 text-[15px] hover:text-accent">{copy.privacyLink} <Arrow diagonal className="size-3" /></Link>
    </Article>
  );
}
