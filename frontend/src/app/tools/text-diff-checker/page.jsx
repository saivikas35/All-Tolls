import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Diff Checker — AllTools",
  description: "Compare two texts line-by-line and highlight differences.",
  alternates: { canonical: "/tools/text-diff-checker" },
};

export default function Page() {
  return <TextToolClient toolId="text-diff-checker" />;
}
