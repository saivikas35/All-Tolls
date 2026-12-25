import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Coefficient of Variation Calculator — AllTools",
  description: "Calculate relative dispersion (CV%) for sample and population data.",
  alternates: { canonical: "/tools/coefficient-of-variation-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="coefficient-of-variation-calculator" />;
}
