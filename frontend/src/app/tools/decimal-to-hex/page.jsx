import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Decimal to Hexadecimal — AllTools",
  description: "Convert base-10 decimal numbers into base-16 hexadecimal.",
  alternates: { canonical: "/tools/decimal-to-hex" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="decimal-hex" initialMode="encode" customTitle="Decimal to Hexadecimal" />;
}
