import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "NS Record Checker — AllTools",
  description: "Look up authoritative Name Server (NS) DNS records for a domain.",
  alternates: { canonical: "/tools/ns-record-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="ns-record-checker" />;
}
