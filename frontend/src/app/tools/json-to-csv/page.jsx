import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "JSON to CSV — AllTools",
  description: "Convert JSON objects and arrays to RFC 4180 CSV.",
  alternates: { canonical: "/tools/json-to-csv" },
};

export default function Page() {
  return <CsvDataToolClient toolId="json-to-csv" />;
}
