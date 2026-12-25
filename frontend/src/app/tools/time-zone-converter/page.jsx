import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Time Zone Converter — AllTools",
  description: "Convert date and time accurately between DST-aware IANA time zones.",
  alternates: { canonical: "/tools/time-zone-converter" },
};

export default function Page() {
  return <TimeDateToolClient toolId="time-zone-converter" />;
}
