import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Cleaner — AllTools",
  description: "Trim whitespace, remove empty rows, and normalize CSV columns.",
  alternates: { canonical: "/tools/csv-cleaner" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-cleaner" />;
}
