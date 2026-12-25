import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Pressure Converter — AllTools",
  description: "Convert Pascals, kPa, bar, atm, PSI, and mmHg.",
  alternates: { canonical: "/tools/pressure-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="pressure-converter" />;
}
