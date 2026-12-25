import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "CSV Duplicate Remover — AllTools",
  description: "Remove duplicate rows from CSV datasets by row or column.",
  alternates: { canonical: "/tools/csv-duplicate-remover" },
};

export default function Page() {
  return <CsvDataToolClient toolId="csv-duplicate-remover" />;
}
