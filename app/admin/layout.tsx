import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { admin } = getMessages(await getLocale());
  return {
    title: admin.workspace,
    robots: { index: false, follow: false },
  };
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
