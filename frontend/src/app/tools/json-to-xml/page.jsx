import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "JSON to XML — AllTools",
  description: "Convert JSON objects and arrays into indented XML documents.",
  alternates: { canonical: "/tools/json-to-xml" },
};

export default function Page() {
  return <CsvDataToolClient toolId="json-to-xml" />;
}
