import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Meta Tag Checker — AllTools",
  description: "Inspect HTML meta tags, Open Graph properties, and Twitter Card metadata.",
  alternates: { canonical: "/tools/meta-tag-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="meta-tag-checker" />;
}
