import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Electrical Unit Converter — AllTools",
  description: "Convert current, voltage, resistance, capacitance, and charge units.",
  alternates: { canonical: "/tools/electrical-unit-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="electrical-unit-converter" />;
}
