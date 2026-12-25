import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "DNS Lookup — AllTools",
  description: "Query A, AAAA, MX, CNAME, NS, TXT, and SOA DNS records for public domains.",
  alternates: { canonical: "/tools/dns-lookup" },
};

export default function Page() {
  return <SeoNetClient toolId="dns-lookup" />;
}
