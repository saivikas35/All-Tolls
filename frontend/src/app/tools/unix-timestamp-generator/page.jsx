import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Unix Timestamp Generator — AllTools",
  description: "Generate Unix timestamps from live time or custom date and time inputs.",
  alternates: { canonical: "/tools/unix-timestamp-generator" },
};

export default function Page() {
  return <TimeDateToolClient toolId="unix-timestamp-generator" />;
}
