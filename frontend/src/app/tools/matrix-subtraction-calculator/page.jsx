import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Matrix Subtraction Calculator — AllTools",
  description: "Subtract or add two matrices of matching dimensions.",
  alternates: { canonical: "/tools/matrix-subtraction-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="matrix-subtraction-calculator" />;
}
