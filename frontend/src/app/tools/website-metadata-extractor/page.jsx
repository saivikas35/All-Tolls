import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Metadata Extractor — AllTools",
  description: "Extract title, meta tags, canonical URL, and social tags from any public webpage.",
  alternates: { canonical: "/tools/website-metadata-extractor" },
};

export default function Page() {
  return <SeoNetClient toolId="website-metadata-extractor" />;
}
