import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "HTML Decoder — AllTools",
  description: "Decode HTML named and numeric entities back into plain characters.",
  alternates: { canonical: "/tools/html-decoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="html" initialMode="decode" customTitle="HTML Decoder" />;
}
