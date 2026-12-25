import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "SHA-512 Hash Generator — AllTools",
  description: "Generate SHA-512 cryptographic digests locally via Web Crypto API.",
  alternates: { canonical: "/tools/sha512-generator" },
};

export default function Page() {
  return <SecurityToolClient toolId="sha512-generator" />;
}
