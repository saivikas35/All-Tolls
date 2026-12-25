import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Page Size Checker — AllTools",
  description: "Measure HTML document transfer size and page load latency.",
  alternates: { canonical: "/tools/page-size-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="page-size-checker" />;
}
