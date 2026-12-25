import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Fibonacci Calculator — AllTools",
  description: "Compute the nth Fibonacci number and full sequence.",
  alternates: { canonical: "/tools/fibonacci-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="fibonacci-calculator" />;
}
