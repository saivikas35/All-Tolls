import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Sorter — AllTools",
  description: "Sort lines alphabetically, naturally, by length, reversed, or shuffled.",
  alternates: { canonical: "/tools/text-sorter" },
};

export default function Page() {
  return <TextToolClient toolId="text-sorter" />;
}
