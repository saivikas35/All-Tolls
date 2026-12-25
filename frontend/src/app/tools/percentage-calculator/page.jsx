import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Percentage Calculator — AllTools",
  description: "Compute percentages, percentage ratios, and percentage increases or decreases.",
  alternates: { canonical: "/tools/percentage-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="percentage-calculator" />;
}
