import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Reverse Text — AllTools",
  description: "Reverse characters, reverse each line, or reverse line order.",
  alternates: { canonical: "/tools/reverse-text" },
};

export default function Page() {
  return <TextToolClient toolId="reverse-text" />;
}
