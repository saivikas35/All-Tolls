import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Base64 Encoder — AllTools",
  description: "Encode text into standard or URL-safe Base64 strings.",
  alternates: { canonical: "/tools/base64-encoder" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="base64" initialMode="encode" customTitle="Base64 Encoder" />;
}
