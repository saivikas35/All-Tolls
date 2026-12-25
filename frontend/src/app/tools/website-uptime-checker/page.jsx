import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Uptime Checker — AllTools",
  description: "Check whether a public website is online and returning a healthy status code.",
  alternates: { canonical: "/tools/website-uptime-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="website-uptime-checker" />;
}
