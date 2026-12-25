import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Canonical URL Checker — AllTools",
  description: "Check rel=canonical tags on public pages to prevent duplicate content.",
  alternates: { canonical: "/tools/canonical-url-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="canonical-url-checker" />;
}
