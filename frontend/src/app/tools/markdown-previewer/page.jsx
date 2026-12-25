import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Markdown Previewer — AllTools",
  description: "Preview Markdown documents as clean, styled HTML.",
  alternates: { canonical: "/tools/markdown-previewer" },
};

export default function Page() {
  return <DevToolClient toolId="markdown-previewer" />;
}
