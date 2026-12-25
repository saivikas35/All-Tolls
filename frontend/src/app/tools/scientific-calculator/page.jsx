import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Scientific Calculator — AllTools",
  description: "Evaluate mathematical, trigonometric, logarithmic, and factorial expressions safely.",
  alternates: { canonical: "/tools/scientific-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="scientific-calculator" />;
}
