import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Empty Row Remover — AllTools",
  description: "Remove empty and delimiter-only rows from tabular data.",
  alternates: { canonical: "/tools/empty-row-remover" },
};

export default function Page() {
  return <CsvDataToolClient toolId="empty-row-remover" />;
}
