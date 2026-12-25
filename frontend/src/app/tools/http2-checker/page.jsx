import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "HTTP/2 Checker — AllTools",
  description: "Verify whether a website supports HTTP/2 over TLS ALPN.",
  alternates: { canonical: "/tools/http2-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="http2-checker" />;
}
