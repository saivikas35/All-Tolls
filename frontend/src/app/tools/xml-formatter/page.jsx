import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "XML Formatter — AllTools",
  description: "Format, indent, and validate XML documents cleanly in your browser.",
  alternates: { canonical: "/tools/xml-formatter" },
};

export default function Page() {
  return <DevToolClient toolId="xml-formatter" />;
}
