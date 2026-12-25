import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Splitter — AllTools",
  description: "Split text by delimiter, newlines, words, regex, or chunk size.",
  alternates: { canonical: "/tools/text-splitter" },
};

export default function Page() {
  return <TextToolClient toolId="text-splitter" />;
}
