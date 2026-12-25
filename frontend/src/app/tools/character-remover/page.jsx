import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Character Remover — AllTools",
  description: "Remove specified characters, digits, punctuation, spaces, or non-ASCII characters.",
  alternates: { canonical: "/tools/character-remover" },
};

export default function Page() {
  return <TextToolClient toolId="character-remover" />;
}
