import AppFeature from "../components/app-feature";
import { Arrow } from "../components/brand";
import Download from "../components/download";
import { DetailRow, PageHeading, Section } from "../components/page-layout";
import RichContent from "../components/rich-content";
import { Accent, ButtonLink } from "../components/ui";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { appDetailFields, getAppPageField, type AppPageField } from "@/lib/site-content";
import { getAppPageContent } from "@/lib/site-content-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.appTitle, description: metadata.appDescription };
}

export default async function AppPage() {
  const [locale, copy] = await Promise.all([getLocale(), getAppPageContent()]);
  const { appPage: text } = getMessages(locale);
  const field = (name: AppPageField) => getAppPageField(copy, name, locale);
  const eyebrow = field("eyebrow");
  const heading = field("heading");
  const accent = field("accent");
  const intro = field("intro");
  const guideTitle = field("guideTitle");
  const guide = field("guide");
  const hasGuide = guide.text.trim().length > 0;
  const details = appDetailFields
    .map(([title, body]) => ({ key: title, title: field(title), copy: field(body) }))
    .filter(item => item.title.text.trim() || item.copy.text.trim());

  return (
    <>
      <PageHeading
        eyebrow={<span lang={eyebrow.language}>{eyebrow.text}</span>}
        title={<><span lang={heading.language}>{heading.text}</span>{accent.text && <><br /><Accent lang={accent.language}>{accent.text}</Accent></>}</>}
        intro={<span lang={intro.language}>{intro.text}</span>}
      >
        {hasGuide && <ButtonLink href="#getting-started" variant="outline" className="mt-7">{text.guideLink} <Arrow diagonal /></ButtonLink>}
      </PageHeading>
      {hasGuide && (
        <Section tight id="getting-started" className="scroll-mt-23 max-tablet:scroll-mt-19">
          <div className="max-w-190 border-t border-line pt-11.25 max-tablet:pt-7.5">
            <h2 className="text-[clamp(44px,4.5vw,64px)] font-bold uppercase leading-[0.98] max-tablet:text-[46px]" lang={guideTitle.text ? guideTitle.language : locale}>{guideTitle.text || text.guideTitle}</h2>
            <RichContent format="markdown" className="mt-8 text-[17px] leading-[1.8] text-muted max-tablet:text-[16px]" language={guide.language} text={guide.text} />
          </div>
        </Section>
      )}
      <AppFeature locale={locale} />
      {details.length > 0 && (
        <Section>
          {details.map((item, index) => (
            <DetailRow key={item.key} as="div" index={index} title={<span lang={item.title.language}>{item.title.text}</span>} copy={<span lang={item.copy.language}>{item.copy.text}</span>} />
          ))}
        </Section>
      )}
      <Download locale={locale} />
    </>
  );
}
