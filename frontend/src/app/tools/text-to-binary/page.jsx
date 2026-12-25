import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text to Binary — AllTools",
  description: "Convert UTF-8 text into 8-bit binary sequences.",
  alternates: { canonical: "/tools/text-to-binary" },
};

export default function Page() {
  return <TextToolClient toolId="text-to-binary" />;
}
