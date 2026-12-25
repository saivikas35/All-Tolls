import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Tabs to Spaces — AllTools",
  description: "Convert tab indentation to spaces or spaces back to tabs.",
  alternates: { canonical: "/tools/tabs-to-spaces" },
};

export default function Page() {
  return <TextToolClient toolId="tabs-to-spaces" />;
}
