import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "TOML to JSON Converter — AllTools",
  description: "Convert configuration files between TOML and JSON instantaneously.",
  alternates: { canonical: "/tools/toml-json-converter" },
};

export default function Page() {
  return <ItCyberClient toolId="toml-json-converter" />;
}
