import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Markdown Editor — AllTools",
  description: "Edit Markdown with live sanitized HTML preview and export to .md or .html.",
  alternates: { canonical: "/tools/markdown-editor" },
};

export default function Page() {
  return <DevToolClient toolId="markdown-editor" />;
}
