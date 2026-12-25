import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "HTML Formatter — AllTools",
  description: "Beautify and indent HTML markup with void tag and script preservation.",
  alternates: { canonical: "/tools/html-formatter" },
};

export default function Page() {
  return <DevToolClient toolId="html-formatter" />;
}
