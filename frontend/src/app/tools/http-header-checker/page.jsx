import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "HTTP Header Checker — AllTools",
  description: "Inspect HTTP response headers and security header posture.",
  alternates: { canonical: "/tools/http-header-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="http-header-checker" />;
}
