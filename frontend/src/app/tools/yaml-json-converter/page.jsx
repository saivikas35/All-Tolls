import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "YAML to JSON Converter — AllTools",
  description: "Convert bidirectionally between YAML and formatted JSON in your browser.",
  alternates: { canonical: "/tools/yaml-json-converter" },
};

export default function Page() {
  return <ItCyberClient toolId="yaml-json-converter" />;
}
