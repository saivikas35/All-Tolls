import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Mean, Median & Mode Calculator — AllTools",
  description: "Calculate mean, median, mode, and range for any dataset.",
  alternates: { canonical: "/tools/mean-median-mode-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="mean-median-mode-calculator" />;
}
