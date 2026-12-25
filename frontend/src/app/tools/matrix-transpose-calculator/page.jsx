import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Matrix Transpose Calculator — AllTools",
  description: "Compute the transpose of any rectangular matrix.",
  alternates: { canonical: "/tools/matrix-transpose-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="matrix-transpose-calculator" />;
}
