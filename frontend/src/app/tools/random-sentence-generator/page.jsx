import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Random Sentence Generator — AllTools",
  description: "Generate random structured sentences across multiple topics locally.",
  alternates: { canonical: "/tools/random-sentence-generator" },
};

export default function Page() {
  return <TextToolClient toolId="random-sentence-generator" />;
}
