import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Merger — AllTools",
  description: "Merge multiple CSV datasets with header alignment.",
  alternates: { canonical: "/tools/csv-merger" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-merger" />;
}
