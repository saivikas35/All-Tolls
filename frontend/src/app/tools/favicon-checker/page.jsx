import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Favicon Checker — AllTools",
  description: "Detect declared icon links, Apple Touch icons, and default /favicon.ico.",
  alternates: { canonical: "/tools/favicon-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="favicon-checker" />;
}
