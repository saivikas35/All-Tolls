import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Age Calculator — AllTools",
  description: "Calculate exact age in years, months, days, and days until next birthday.",
  alternates: { canonical: "/tools/age-calculator" },
};

export default function Page() {
  return <TimeDateToolClient toolId="age-calculator" />;
}
