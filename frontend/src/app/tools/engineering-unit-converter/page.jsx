import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Engineering Unit Converter — AllTools",
  description: "Convert force, torque, density, and volumetric flow rate units.",
  alternates: { canonical: "/tools/engineering-unit-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="engineering-unit-converter" />;
}
