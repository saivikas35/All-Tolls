import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "HTML Encoder — AllTools",
  description: "Escape special characters into HTML entities safely.",
  alternates: { canonical: "/tools/html-encoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="html" initialMode="encode" customTitle="HTML Encoder" />;
}
