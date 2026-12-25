import MathToolClient from "@/components/tools/MathToolClient";

export const metadata = {
  title: "Binary Division Calculator — AllTools",
  description: "Perform binary integer division with binary and decimal quotient and remainder.",
  alternates: { canonical: "/tools/binary-division-calculator" },
};

export default function Page() {
  return <MathToolClient toolId="binary-division-calculator" />;
}
