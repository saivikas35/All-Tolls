import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Sitemap XML Generator — AllTools",
  description: "Generate valid XML sitemaps with changefreq and priority from a URL list.",
  alternates: { canonical: "/tools/sitemap-xml-generator" },
};

export default function Page() {
  return <SeoNetClient toolId="sitemap-xml-generator" />;
}
