import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Standard Deviation Calculator — AllTools",
  description: "Calculate sample and population standard deviation and variance.",
  alternates: { canonical: "/tools/standard-deviation-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="standard-deviation-calculator" />;
}
