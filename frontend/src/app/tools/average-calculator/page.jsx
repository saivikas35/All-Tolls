import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Average Calculator — AllTools",
  description: "Calculate arithmetic mean, sum, count, min, max, and range.",
  alternates: { canonical: "/tools/average-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="average-calculator" />;
}
