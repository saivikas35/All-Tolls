import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Frequency Converter — AllTools",
  description: "Convert Hz, kHz, MHz, GHz, THz, RPM, and rad/s.",
  alternates: { canonical: "/tools/frequency-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="frequency-converter" />;
}
