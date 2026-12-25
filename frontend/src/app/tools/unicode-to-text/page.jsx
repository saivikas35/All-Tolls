import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Unicode to Text — AllTools",
  description: "Decode Unicode escape sequences back into readable text.",
  alternates: { canonical: "/tools/unicode-to-text" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="unicode" initialMode="decode" customTitle="Unicode to Text" />;
}
