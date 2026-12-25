import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Password Strength Checker — AllTools",
  description: "Evaluate password entropy, diversity, and crack resistance locally.",
  alternates: { canonical: "/tools/password-strength-checker" },
};

export default function Page() {
  return <SecurityToolClient toolId="password-strength-checker" />;
}
