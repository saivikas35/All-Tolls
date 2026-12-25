import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Character Replacer — AllTools",
  description: "Find and replace characters or substrings with match count.",
  alternates: { canonical: "/tools/character-replacer" },
};

export default function Page() {
  return <TextToolClient toolId="character-replacer" />;
}
