import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "JSON Sorter — AllTools",
  description: "Sort JSON object keys recursively A-Z or Z-A.",
  alternates: { canonical: "/tools/json-sorter" },
};

export default function Page() {
  return <DevToolClient toolId="json-sorter" />;
}
