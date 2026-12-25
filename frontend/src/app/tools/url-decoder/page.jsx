import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "URL Decoder — AllTools",
  description: "Decode percent-encoded URL strings back into readable text.",
  alternates: { canonical: "/tools/url-decoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="url" initialMode="decode" customTitle="URL Decoder" />;
}
