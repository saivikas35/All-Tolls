import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Prime Number Calculator — AllTools",
  description: "Check primality, find nearest primes, or list primes in a range.",
  alternates: { canonical: "/tools/prime-number-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="prime-number-calculator" />;
}
