import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Rectangle Area Calculator — AllTools",
  description: "Calculate area, perimeter, and diagonal of a rectangle.",
  alternates: { canonical: "/tools/rectangle-area-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="rectangle-area-calculator" />;
}
