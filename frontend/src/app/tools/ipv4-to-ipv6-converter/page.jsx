import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "IPv4 to IPv6 Converter — AllTools",
  description: "Convert IPv4 addresses into IPv4-mapped IPv6, expanded, and 6to4 notation.",
  alternates: { canonical: "/tools/ipv4-to-ipv6-converter" },
};

export default function Page() {
  return <SeoNetClient toolId="ipv4-to-ipv6-converter" />;
}
