import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "UUID Generator — AllTools",
  description: "Generate cryptographically random RFC 4122 v4 UUIDs individually or in bulk.",
  alternates: { canonical: "/tools/uuid-generator" },
};

export default function Page() {
  return <DevToolClient toolId="uuid-generator" />;
}
