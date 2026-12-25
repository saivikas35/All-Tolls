import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Cron Expression Generator — AllTools",
  description: "Build, describe, and preview upcoming runs for 5-field cron schedules.",
  alternates: { canonical: "/tools/cron-generator" },
};

export default function Page() {
  return <DevToolClient toolId="cron-generator" />;
}
