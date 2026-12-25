import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Power Converter — AllTools",
  description: "Convert Watts, kilowatts, megawatts, horsepower, and BTU/h.",
  alternates: { canonical: "/tools/power-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="power-converter" />;
}
