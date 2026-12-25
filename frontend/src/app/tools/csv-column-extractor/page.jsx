import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Column Extractor — AllTools",
  description: "Select and extract specific columns from CSV data.",
  alternates: { canonical: "/tools/csv-column-extractor" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-column-extractor" />;
}
