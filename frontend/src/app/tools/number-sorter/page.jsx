import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Number Sorter — AllTools",
  description: "Sort lists of numbers ascending or descending with deduplication.",
  alternates: { canonical: "/tools/number-sorter" },
};

export default function Page() {
  return <CsvDataToolClient toolId="number-sorter" />;
}
