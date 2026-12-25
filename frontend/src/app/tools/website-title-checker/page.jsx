import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Title Checker — AllTools",
  description: "Inspect HTML title tags and character length for search engine snippets.",
  alternates: { canonical: "/tools/website-title-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="website-title-checker" />;
}
