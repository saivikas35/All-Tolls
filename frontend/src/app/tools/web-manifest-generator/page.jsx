import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Web Manifest Generator — AllTools",
  description: "Generate PWA site.webmanifest JSON configurations with theme colors and icons.",
  alternates: { canonical: "/tools/web-manifest-generator" },
};

export default function Page() {
  return <SeoNetClient toolId="web-manifest-generator" />;
}
