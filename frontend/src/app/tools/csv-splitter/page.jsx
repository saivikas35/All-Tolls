import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Splitter — AllTools",
  description: "Split CSV datasets by row chunk size or column values.",
  alternates: { canonical: "/tools/csv-splitter" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-splitter" />;
}
