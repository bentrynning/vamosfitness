import { getInstagramFeedState } from "@/lib/instagram-feed";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import InstagramGallery from "../components/instagram-gallery";
import { PageHeading, Section } from "../components/page-layout";
import { Accent } from "../components/ui";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.instagramTitle, description: metadata.instagramDescription };
}

export default async function InstagramPage() {
  const [initial, locale] = await Promise.all([getInstagramFeedState(), getLocale()]);
  const { instagram: text } = getMessages(locale);
  return (
    <>
      <PageHeading eyebrow={text.eyebrow} title={<>{text.heading}<br /><Accent>{text.accent}</Accent></>} intro={text.intro} />
      <Section tight><InstagramGallery initial={initial} /></Section>
    </>
  );
}
