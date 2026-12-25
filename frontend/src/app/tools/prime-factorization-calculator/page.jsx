import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Prime Factorization Calculator — AllTools",
  description: "Find prime factors and exponential decomposition of integers.",
  alternates: { canonical: "/tools/prime-factorization-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="prime-factorization-calculator" />;
}
