import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Leap Year Checker — AllTools",
  description: "Verify leap years using Gregorian rules and list leap years in any range.",
  alternates: { canonical: "/tools/leap-year-checker" },
};

export default function Page() {
  return <TimeDateToolClient toolId="leap-year-checker" />;
}
