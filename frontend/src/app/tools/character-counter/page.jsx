import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Character Counter — AllTools",
  description: "Count characters with and without spaces, letters, digits, symbols, and UTF-8 bytes.",
  alternates: { canonical: "/tools/character-counter" },
};

export default function Page() {
  return <TextToolClient toolId="character-counter" />;
}
