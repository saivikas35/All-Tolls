import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Color Extractor — AllTools",
  description: "Extract HEX, RGB, and HSL colors from a public website's CSS stylesheets.",
  alternates: { canonical: "/tools/website-color-extractor" },
};

export default function Page() {
  return <SeoNetClient toolId="website-color-extractor" />;
}
