import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Hexadecimal to ASCII — AllTools",
  description: "Decode hexadecimal bytes back into ASCII/UTF-8 text.",
  alternates: { canonical: "/tools/hex-to-ascii" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="ascii-hex" initialMode="decode" customTitle="Hexadecimal to ASCII" />;
}
