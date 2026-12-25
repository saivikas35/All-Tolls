import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Remove Empty Lines — AllTools",
  description: "Remove blank and whitespace-only lines from text instantly.",
  alternates: { canonical: "/tools/remove-empty-lines" },
};

export default function Page() {
  return <TextToolClient toolId="remove-empty-lines" />;
}
