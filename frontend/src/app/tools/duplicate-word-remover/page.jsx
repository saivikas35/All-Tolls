import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Duplicate Word Remover — AllTools",
  description: "Remove consecutive duplicate words or deduplicate all repeated words.",
  alternates: { canonical: "/tools/duplicate-word-remover" },
};

export default function Page() {
  return <TextToolClient toolId="duplicate-word-remover" />;
}
