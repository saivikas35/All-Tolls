import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Base64 Decoder — AllTools",
  description: "Decode standard or URL-safe Base64 strings back into UTF-8 text.",
  alternates: { canonical: "/tools/base64-decoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="base64" initialMode="decode" customTitle="Base64 Decoder" />;
}
