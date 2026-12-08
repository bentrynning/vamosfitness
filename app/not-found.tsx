import { Arrow } from "./components/brand";
import { ButtonLink } from "./components/ui";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function NotFound() {
  const { notFound: text } = getMessages(await getLocale());
  return (
    <section className="wrap page-heading">
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.heading}</h1>
      <p>{text.copy}</p>
      <ButtonLink href="/" variant="outline">{text.back} <Arrow /></ButtonLink>
    </section>
  );
}
