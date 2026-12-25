import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "JavaScript Beautifier — AllTools",
  description: "Format minified JavaScript into clean, indented code.",
  alternates: { canonical: "/tools/javascript-beautifier" },
};

export default function Page() {
  return <DevToolClient toolId="javascript-beautifier" />;
}
