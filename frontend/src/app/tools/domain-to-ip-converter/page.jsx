import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Domain to IP Converter — AllTools",
  description: "Resolve public domain names into IPv4 and IPv6 addresses.",
  alternates: { canonical: "/tools/domain-to-ip-converter" },
};

export default function Page() {
  return <SeoNetClient toolId="domain-to-ip-converter" />;
}
