import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Length Converter — AllTools",
  description: "Convert meters, kilometers, miles, feet, inches, yards, and nautical miles.",
  alternates: { canonical: "/tools/length-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="length-converter" />;
}
