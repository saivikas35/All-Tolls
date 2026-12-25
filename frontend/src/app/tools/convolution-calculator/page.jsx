import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Convolution Calculator — AllTools",
  description: "Compute the discrete 1D linear convolution of two numeric sequences.",
  alternates: { canonical: "/tools/convolution-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="convolution-calculator" />;
}
