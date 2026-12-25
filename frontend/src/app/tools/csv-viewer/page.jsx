import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Viewer — AllTools",
  description: "Inspect CSV data in a searchable, sortable table viewer.",
  alternates: { canonical: "/tools/csv-viewer" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-viewer" />;
}
