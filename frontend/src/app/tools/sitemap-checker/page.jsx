import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Sitemap Checker — AllTools",
  description: "Fetch and validate XML sitemaps and sitemap indexes for any public site.",
  alternates: { canonical: "/tools/sitemap-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="sitemap-checker" />;
}
