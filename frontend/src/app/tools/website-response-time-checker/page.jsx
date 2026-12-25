import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Response Time Checker — AllTools",
  description: "Measure HTTP connection and response latency in milliseconds.",
  alternates: { canonical: "/tools/website-response-time-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="website-response-time-checker" />;
}
