import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Case Converter — AllTools",
  description: "Convert text to uppercase, lowercase, title case, sentence case, camelCase, snake_case, and more.",
  alternates: { canonical: "/tools/case-converter" },
};

export default function Page() {
  return <TextToolClient toolId="case-converter" />;
}
