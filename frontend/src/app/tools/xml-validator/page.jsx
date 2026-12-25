import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "XML Validator — AllTools",
  description: "Validate XML well-formedness, tag nesting, and root structure.",
  alternates: { canonical: "/tools/xml-validator" },
};

export default function Page() {
  return <DevToolClient toolId="xml-validator" />;
}
