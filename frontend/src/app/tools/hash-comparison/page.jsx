import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "Hash Comparison Tool — AllTools",
  description: "Compare two hash digests and identify algorithm bit length.",
  alternates: { canonical: "/tools/hash-comparison" },
};

export default function Page() {
  return <SecurityToolClient toolId="hash-comparison" />;
}
