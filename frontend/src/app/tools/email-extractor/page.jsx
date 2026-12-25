import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "Email Address Extractor — AllTools",
  description: "Extract, deduplicate, and sort email addresses from text.",
  alternates: { canonical: "/tools/email-extractor" },
};

export default function Page() {
  return <CsvDataToolClient toolId="email-extractor" />;
}
