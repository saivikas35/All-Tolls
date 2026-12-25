import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Speed Converter — AllTools",
  description: "Convert m/s, km/h, mph, ft/s, knots, and Mach.",
  alternates: { canonical: "/tools/speed-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="speed-converter" />;
}
