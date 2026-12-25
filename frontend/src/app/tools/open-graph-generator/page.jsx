import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Open Graph Generator — AllTools",
  description: "Generate Open Graph (og:) and Twitter Card meta tags for rich social sharing.",
  alternates: { canonical: "/tools/open-graph-generator" },
};

export default function Page() {
  return <SeoNetClient toolId="open-graph-generator" />;
}
