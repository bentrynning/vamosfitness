import AuthForm from "@/app/components/auth-form";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  return { title: getMessages(await getLocale()).metadata.setupTitle };
}

export default function SetupPage() {
  return <AuthForm mode="setup" />;
}
