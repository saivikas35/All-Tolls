import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Permutation & Combination Calculator — AllTools",
  description: "Calculate exact nPr and nCr with or without repetition.",
  alternates: { canonical: "/tools/permutation-combination-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="permutation-combination-calculator" />;
}
