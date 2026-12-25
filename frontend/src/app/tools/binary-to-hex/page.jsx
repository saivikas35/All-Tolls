import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Binary to Hexadecimal — AllTools",
  description: "Convert binary bit strings to hexadecimal representation.",
  alternates: { canonical: "/tools/binary-to-hex" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="hex-binary" initialMode="decode" customTitle="Binary to Hexadecimal" />;
}
