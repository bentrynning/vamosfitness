import { Arrow } from "./components/brand";
import { ButtonLink } from "./components/ui";
import { PageHeading } from "./components/page-layout";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function NotFound() {
  const { notFound: text } = getMessages(await getLocale());
  return (
    <PageHeading eyebrow={text.eyebrow} title={text.heading}>
      <p>{text.copy}</p>
      <ButtonLink href="/" variant="outline">{text.back} <Arrow /></ButtonLink>
    </PageHeading>
  );
}
