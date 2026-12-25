import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV to JSON — AllTools",
  description: "Convert RFC 4180 CSV data to structured JSON arrays.",
  alternates: { canonical: "/tools/csv-to-json" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-to-json" />;
}
