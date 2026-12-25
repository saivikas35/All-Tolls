import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Weight & Mass Converter — AllTools",
  description: "Convert kilograms, grams, pounds, ounces, stones, and tons.",
  alternates: { canonical: "/tools/weight-mass-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="weight-mass-converter" />;
}
