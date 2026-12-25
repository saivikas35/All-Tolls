import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Repeater — AllTools",
  description: "Repeat text multiple times with custom separators and numbering.",
  alternates: { canonical: "/tools/text-repeater" },
};

export default function Page() {
  return <TextToolClient toolId="text-repeater" />;
}
