import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text to ASCII — AllTools",
  description: "Convert text into decimal, hex, or octal ASCII codes.",
  alternates: { canonical: "/tools/text-to-ascii" },
};

export default function Page() {
  return <TextToolClient toolId="text-to-ascii" />;
}
