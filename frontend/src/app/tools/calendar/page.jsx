import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Calendar — AllTools",
  description: "Interactive monthly calendar with day-of-year and remaining-days inspection.",
  alternates: { canonical: "/tools/calendar" },
};

export default function Page() {
  return <TimeDateToolClient toolId="calendar" />;
}
