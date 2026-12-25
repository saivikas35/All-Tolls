import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "URL Parser & Query Builder — AllTools",
  description: "Parse URL components and edit query string parameters interactively.",
  alternates: { canonical: "/tools/url-parser" },
};

export default function Page() {
  return <ItCyberClient toolId="url-parser" />;
}
