import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Volume Converter — AllTools",
  description: "Convert liters, milliliters, cubic meters, gallons, cups, and fluid ounces.",
  alternates: { canonical: "/tools/volume-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="volume-converter" />;
}
