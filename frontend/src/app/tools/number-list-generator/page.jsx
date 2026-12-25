import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Number List Generator — AllTools",
  description: "Generate numeric sequences with custom step, padding, and affixes.",
  alternates: { canonical: "/tools/number-list-generator" },
};

export default function Page() {
  return <CsvDataToolClient toolId="number-list-generator" />;
}
