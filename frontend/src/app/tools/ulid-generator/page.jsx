import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "ULID & NanoID Generator — AllTools",
  description: "Generate sortable ULIDs, decode timestamps, and create cryptographically random NanoIDs.",
  alternates: { canonical: "/tools/ulid-generator" },
};

export default function Page() {
  return <ItCyberClient toolId="ulid-generator" />;
}
