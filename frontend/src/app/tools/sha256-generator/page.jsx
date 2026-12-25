import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "SHA-256 Hash Generator — AllTools",
  description: "Generate SHA-256 cryptographic hashes locally via Web Crypto API.",
  alternates: { canonical: "/tools/sha256-generator" },
};

export default function Page() {
  return <SecurityToolClient toolId="sha256-generator" />;
}
