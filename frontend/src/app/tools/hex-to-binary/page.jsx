import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Hexadecimal to Binary — AllTools",
  description: "Convert hexadecimal strings to binary representation.",
  alternates: { canonical: "/tools/hex-to-binary" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="hex-binary" initialMode="encode" customTitle="Hexadecimal to Binary" />;
}
