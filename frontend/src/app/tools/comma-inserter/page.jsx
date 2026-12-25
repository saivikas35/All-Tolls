import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Comma Inserter — AllTools",
  description: "Convert lines or words into comma-separated lists with optional quotes.",
  alternates: { canonical: "/tools/comma-inserter" },
};

export default function Page() {
  return <TextToolClient toolId="comma-inserter" />;
}
