import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Hexadecimal to Decimal — AllTools",
  description: "Convert hexadecimal numbers back into base-10 decimal integers.",
  alternates: { canonical: "/tools/hex-to-decimal" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="decimal-hex" initialMode="decode" customTitle="Hexadecimal to Decimal" />;
}
