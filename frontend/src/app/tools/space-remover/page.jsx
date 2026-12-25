import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Space Remover — AllTools",
  description: "Collapse extra spaces, trim line edges, or remove all whitespace.",
  alternates: { canonical: "/tools/space-remover" },
};

export default function Page() {
  return <TextToolClient toolId="space-remover" />;
}
