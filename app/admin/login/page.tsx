import AuthForm from "@/app/components/auth-form";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  return { title: getMessages(await getLocale()).metadata.loginTitle };
}

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
