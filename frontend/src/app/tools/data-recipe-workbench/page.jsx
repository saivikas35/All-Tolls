import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "Data Recipe Workbench — AllTools",
  description: "CyberChef-inspired multi-step recipe chainer for encoding, sorting, regex, and JSON transforms.",
  alternates: { canonical: "/tools/data-recipe-workbench" },
};

export default function Page() {
  return <ItCyberClient toolId="data-recipe-workbench" />;
}
