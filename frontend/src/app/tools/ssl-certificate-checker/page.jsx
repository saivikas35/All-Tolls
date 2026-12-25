import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "SSL Certificate Checker — AllTools",
  description: "Inspect TLS certificate subject, issuer, SANs, protocol, and cipher suite.",
  alternates: { canonical: "/tools/ssl-certificate-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="ssl-certificate-checker" />;
}
