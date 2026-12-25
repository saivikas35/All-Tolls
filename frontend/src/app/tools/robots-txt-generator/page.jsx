import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Robots.txt Generator — AllTools",
  description: "Create valid robots.txt rules for search engine crawlers and sitemaps.",
  alternates: { canonical: "/tools/robots-txt-generator" },
};

export default function Page() {
  return <SeoNetClient toolId="robots-txt-generator" />;
}
