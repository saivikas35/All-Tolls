import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Factorial Calculator — AllTools",
  description: "Calculate exact BigInt factorials n! with digit and trailing zero counts.",
  alternates: { canonical: "/tools/factorial-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="factorial-calculator" />;
}
