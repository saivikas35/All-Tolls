import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Time Converter — AllTools",
  description: "Convert nanoseconds, milliseconds, seconds, minutes, hours, days, weeks, and years.",
  alternates: { canonical: "/tools/time-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="time-converter" />;
}
