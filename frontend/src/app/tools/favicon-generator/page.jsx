import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Favicon Generator — AllTools",
  description: "Generate multi-resolution PNG favicons and favicon.ico locally in your browser.",
  alternates: { canonical: "/tools/favicon-generator" },
};

export default function Page() {
  return <SeoNetClient toolId="favicon-generator" />;
}
