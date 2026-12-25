import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "ASCII Art Generator — AllTools",
  description: "Generate multi-line ASCII banner art from text in multiple styles.",
  alternates: { canonical: "/tools/ascii-art-generator" },
};

export default function Page() {
  return <TextToolClient toolId="ascii-art-generator" />;
}
