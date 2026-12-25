import CsvDataToolClient from "@/components/tools/CsvDataToolClient";

export const metadata = {
  title: "URL List Cleaner — AllTools",
  description: "Extract, validate, deduplicate, and strip tracking parameters from URLs.",
  alternates: { canonical: "/tools/url-list-cleaner" },
};

export default function Page() {
  return <CsvDataToolClient toolId="url-list-cleaner" />;
}
