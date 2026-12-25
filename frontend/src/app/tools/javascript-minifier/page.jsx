import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "JavaScript Minifier — AllTools",
  description: "Minify JavaScript while preserving strings and regular expressions.",
  alternates: { canonical: "/tools/javascript-minifier" },
};

export default function Page() {
  return <DevToolClient toolId="javascript-minifier" />;
}
