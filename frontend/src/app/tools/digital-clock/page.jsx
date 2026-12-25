import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Digital Clock — AllTools",
  description: "Live 12/24-hour digital clock with local date and timezone display.",
  alternates: { canonical: "/tools/digital-clock" },
};

export default function Page() {
  return <TimeDateToolClient toolId="digital-clock" />;
}
