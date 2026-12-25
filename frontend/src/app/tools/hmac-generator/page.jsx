import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "HMAC Generator & Verifier — AllTools",
  description: "Compute HMAC-SHA256, SHA-384, and SHA-512 signatures locally using Web Crypto.",
  alternates: { canonical: "/tools/hmac-generator" },
};

export default function Page() {
  return <ItCyberClient toolId="hmac-generator" />;
}
