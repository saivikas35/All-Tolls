import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Area Converter — AllTools",
  description: "Convert square meters, hectares, acres, square feet, and square miles.",
  alternates: { canonical: "/tools/area-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="area-converter" />;
}
