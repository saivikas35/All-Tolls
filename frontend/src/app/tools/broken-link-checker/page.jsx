import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Broken Link Checker — AllTools",
  description: "Extract hyperlinks from a page and verify HTTP status codes safely.",
  alternates: { canonical: "/tools/broken-link-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="broken-link-checker" />;
}
