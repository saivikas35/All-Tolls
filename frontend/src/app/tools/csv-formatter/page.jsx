import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Formatter — AllTools",
  description: "Re-format CSV delimiters, quoting, and column alignment.",
  alternates: { canonical: "/tools/csv-formatter" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-formatter" />;
}
