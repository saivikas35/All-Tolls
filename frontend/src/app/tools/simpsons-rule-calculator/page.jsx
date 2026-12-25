import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Simpson's Rule Calculator — AllTools",
  description: "Approximate definite integrals numerically using Simpson's 1/3 Rule.",
  alternates: { canonical: "/tools/simpsons-rule-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="simpsons-rule-calculator" />;
}
