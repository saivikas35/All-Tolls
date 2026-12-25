import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Radians Converter — AllTools",
  description: "Convert radians to degrees, gradians, turns, and arcminutes.",
  alternates: { canonical: "/tools/radians-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="radians-converter" />;
}
