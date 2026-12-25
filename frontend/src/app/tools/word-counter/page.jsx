import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Word Counter — AllTools",
  description: "Count words, unique words, characters, sentences, paragraphs, and reading time.",
  alternates: { canonical: "/tools/word-counter" },
};

export default function Page() {
  return <TextToolClient toolId="word-counter" />;
}
