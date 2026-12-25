import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Strong Password Generator — AllTools",
  description: "Generate cryptographically secure random passwords locally with zero storage.",
  alternates: { canonical: "/tools/password-generator" },
};

export default function Page() {
  return <SecurityToolClient toolId="password-generator" />;
}
