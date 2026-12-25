import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "MX Record Checker — AllTools",
  description: "Look up Mail Exchange (MX) DNS records for any domain.",
  alternates: { canonical: "/tools/mx-record-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="mx-record-checker" />;
}
