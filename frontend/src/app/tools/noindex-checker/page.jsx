import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Noindex Checker — AllTools",
  description: "Check meta robots and X-Robots-Tag HTTP headers for noindex or nofollow directives.",
  alternates: { canonical: "/tools/noindex-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="noindex-checker" />;
}
