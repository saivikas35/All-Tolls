import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Trimmer — AllTools",
  description: "Trim whitespace, strip custom edge characters, or truncate length.",
  alternates: { canonical: "/tools/text-trimmer" },
};

export default function Page() {
  return <TextToolClient toolId="text-trimmer" />;
}
