import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Remove Duplicate Lines — AllTools",
  description: "Remove repeated lines while preserving original order.",
  alternates: { canonical: "/tools/remove-duplicate-lines" },
};

export default function Page() {
  return <TextToolClient toolId="remove-duplicate-lines" />;
}
