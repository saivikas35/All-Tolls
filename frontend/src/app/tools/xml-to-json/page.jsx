import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "XML to JSON — AllTools",
  description: "Convert XML elements and attributes into clean JSON.",
  alternates: { canonical: "/tools/xml-to-json" },
};

export default function Page() {
  return <CsvDataToolClient toolId="xml-to-json" />;
}
