import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Stopwatch — AllTools",
  description: "High-precision millisecond stopwatch with lap tracking and CSV export.",
  alternates: { canonical: "/tools/stopwatch" },
};

export default function Page() {
  return <TimeDateToolClient toolId="stopwatch" />;
}
