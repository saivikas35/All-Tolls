import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Code Syntax Highlighter — AllTools",
  description: "Highlight source code in multiple languages and export themed HTML.",
  alternates: { canonical: "/tools/code-syntax-highlighter" },
};

export default function Page() {
  return <DevToolClient toolId="code-syntax-highlighter" />;
}
