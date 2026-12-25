import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "CNAME Record Checker — AllTools",
  description: "Look up Canonical Name (CNAME) DNS alias records for a domain.",
  alternates: { canonical: "/tools/cname-record-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="cname-record-checker" />;
}
