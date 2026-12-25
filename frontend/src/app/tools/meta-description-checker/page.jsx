import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Meta Description Checker — AllTools",
  description: "Inspect meta description text and verify optimal snippet length.",
  alternates: { canonical: "/tools/meta-description-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="meta-description-checker" />;
}
