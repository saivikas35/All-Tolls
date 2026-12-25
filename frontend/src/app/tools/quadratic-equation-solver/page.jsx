import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Quadratic Equation Solver — AllTools",
  description: "Solve ax^2 + bx + c = 0 for real or complex roots and vertex.",
  alternates: { canonical: "/tools/quadratic-equation-solver" },
};

export default function Page() {
  return <MathToolClient toolId="quadratic-equation-solver" />;
}
