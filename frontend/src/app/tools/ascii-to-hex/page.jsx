import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "ASCII to Hexadecimal — AllTools",
  description: "Convert ASCII text into hexadecimal byte sequences.",
  alternates: { canonical: "/tools/ascii-to-hex" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="ascii-hex" initialMode="encode" customTitle="ASCII to Hexadecimal" />;
}
