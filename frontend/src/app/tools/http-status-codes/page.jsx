import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "HTTP Status Codes Reference — AllTools",
  description: "Instant searchable lookup reference for HTTP 1xx-5xx status codes.",
  alternates: { canonical: "/tools/http-status-codes" },
};

export default function Page() {
  return <ItCyberClient toolId="http-status-codes" />;
}
