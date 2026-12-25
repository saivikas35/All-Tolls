import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Modular Inverse Calculator — AllTools",
  description: "Compute modular multiplicative inverse a^-1 mod m.",
  alternates: { canonical: "/tools/modular-inverse-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="modular-inverse-calculator" />;
}
