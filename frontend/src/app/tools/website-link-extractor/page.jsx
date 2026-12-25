import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Link Extractor — AllTools",
  description: "Extract and classify internal and external links from any public webpage.",
  alternates: { canonical: "/tools/website-link-extractor" },
};

export default function Page() {
  return <SeoNetClient toolId="website-link-extractor" />;
}
