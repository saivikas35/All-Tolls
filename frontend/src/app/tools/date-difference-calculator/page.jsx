import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Date Difference Calculator — AllTools",
  description: "Compute exact years, months, days, weeks, and hours between two dates.",
  alternates: { canonical: "/tools/date-difference-calculator" },
};

export default function Page() {
  return <TimeDateToolClient toolId="date-difference-calculator" />;
}
