import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Text Pattern Finder — AllTools",
  description: "Search text using regex or literal patterns with line and column matches.",
  alternates: { canonical: "/tools/text-pattern-finder" },
};

export default function Page() {
  return <TextToolClient toolId="text-pattern-finder" />;
}
