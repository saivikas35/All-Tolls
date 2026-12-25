import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "GCD & LCM Calculator — AllTools",
  description: "Compute Greatest Common Divisor and Least Common Multiple of integers.",
  alternates: { canonical: "/tools/gcd-lcm-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="gcd-lcm-calculator" />;
}
