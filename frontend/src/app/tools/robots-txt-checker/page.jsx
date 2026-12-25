import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Robots.txt Checker — AllTools",
  description: "Fetch and parse robots.txt directives and declared sitemaps safely.",
  alternates: { canonical: "/tools/robots-txt-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="robots-txt-checker" />;
}
