import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Energy Converter — AllTools",
  description: "Convert joules, calories, kcal, Wh, kWh, eV, and BTU.",
  alternates: { canonical: "/tools/energy-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="energy-converter" />;
}
