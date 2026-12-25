import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Random String Generator — AllTools",
  description: "Generate secure random strings using standard or custom character sets.",
  alternates: { canonical: "/tools/random-string-generator" },
};

export default function Page() {
  return <SecurityToolClient toolId="random-string-generator" />;
}
