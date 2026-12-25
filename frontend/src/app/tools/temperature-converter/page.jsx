import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Temperature Converter — AllTools",
  description: "Convert Celsius, Fahrenheit, Kelvin, and Rankine.",
  alternates: { canonical: "/tools/temperature-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="temperature-converter" />;
}
