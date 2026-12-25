import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Angle Converter — AllTools",
  description: "Convert degrees, radians, gradians, arcminutes, arcseconds, and turns.",
  alternates: { canonical: "/tools/angle-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="angle-converter" />;
}
