import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Random Data Generator — AllTools",
  description: "Generate mock structured datasets in JSON, CSV, or SQL formats.",
  alternates: { canonical: "/tools/random-data-generator" },
};

export default function Page() {
  return <CsvDataToolClient toolId="random-data-generator" />;
}
