import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "H1 Tag Checker — AllTools",
  description: "Inspect primary H1 heading tags and count on any public webpage.",
  alternates: { canonical: "/tools/h1-tag-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="h1-tag-checker" />;
}
