import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Regex Tester — AllTools",
  description: "Test JavaScript regular expressions with flags, match positions, and capture groups.",
  alternates: { canonical: "/tools/regex-tester" },
};

export default function Page() {
  return <DevToolClient toolId="regex-tester" />;
}
