import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Random Token Generator — AllTools",
  description: "Generate secure API and session tokens using Web Crypto CSPRNG.",
  alternates: { canonical: "/tools/random-token-generator" },
};

export default function Page() {
  return <SecurityToolClient toolId="random-token-generator" />;
}
