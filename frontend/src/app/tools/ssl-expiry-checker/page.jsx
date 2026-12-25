import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "SSL Expiry Checker — AllTools",
  description: "Check SSL/TLS certificate expiration date and days remaining.",
  alternates: { canonical: "/tools/ssl-expiry-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="ssl-expiry-checker" />;
}
