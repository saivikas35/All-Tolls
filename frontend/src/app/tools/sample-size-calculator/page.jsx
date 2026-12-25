import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Sample Size Calculator — AllTools",
  description: "Compute survey sample sizes using Cochran's formula and finite population correction.",
  alternates: { canonical: "/tools/sample-size-calculator" },
};

export default function Page() {
  return <CsvDataToolClient toolId="sample-size-calculator" />;
}
