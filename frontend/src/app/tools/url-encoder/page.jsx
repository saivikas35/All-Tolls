import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "URL Encoder — AllTools",
  description: "Percent-encode URL strings and query parameters safely.",
  alternates: { canonical: "/tools/url-encoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="url" initialMode="encode" customTitle="URL Encoder" />;
}
