import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "RSA / ECDSA Key Pair Generator — AllTools",
  description: "Generate PEM PKCS#8 and SPKI RSA/ECDSA cryptographic key pairs locally.",
  alternates: { canonical: "/tools/keypair-generator" },
};

export default function Page() {
  return <ItCyberClient toolId="keypair-generator" />;
}
