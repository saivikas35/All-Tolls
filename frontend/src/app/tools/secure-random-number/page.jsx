import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Secure Random Number Generator — AllTools",
  description: "Generate unbiased cryptographically random integers or decimals.",
  alternates: { canonical: "/tools/secure-random-number" },
};

export default function Page() {
  return <SecurityToolClient toolId="secure-random-number" />;
}
