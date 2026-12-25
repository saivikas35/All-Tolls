import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Number Filter — AllTools",
  description: "Filter numeric lists by thresholds, ranges, parity, or primality.",
  alternates: { canonical: "/tools/number-filter" },
};

export default function Page() {
  return <CsvDataToolClient toolId="number-filter" />;
}
