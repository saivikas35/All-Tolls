import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Days Between Dates — AllTools",
  description: "Count total calendar days, weekdays, and weekend days between dates.",
  alternates: { canonical: "/tools/days-between-dates" },
};

export default function Page() {
  return <TimeDateToolClient toolId="days-between-dates" />;
}
