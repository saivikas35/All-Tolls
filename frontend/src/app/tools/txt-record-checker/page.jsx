import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "TXT Record Checker — AllTools",
  description: "Look up TXT DNS records including SPF and domain verification entries.",
  alternates: { canonical: "/tools/txt-record-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="txt-record-checker" />;
}
