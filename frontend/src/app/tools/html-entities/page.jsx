import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "HTML Entities Encoder/Decoder — AllTools",
  description: "Encode special characters to HTML entities and decode named or numeric entities.",
  alternates: { canonical: "/tools/html-entities" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="html" initialMode="encode" category="Developer Tools" customTitle="HTML Entities Encoder/Decoder" />;
}
