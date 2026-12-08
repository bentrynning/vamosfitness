import AuthForm from "@/app/components/auth-form";

export const metadata = { title: "Set up your team" };

export default function SetupPage() {
  return <AuthForm mode="setup" />;
}
