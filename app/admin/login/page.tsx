import AuthForm from "@/app/components/auth-form";

export const metadata = { title: "Team sign in" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
