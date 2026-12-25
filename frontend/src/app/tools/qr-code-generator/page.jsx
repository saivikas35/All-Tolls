import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "QR Code Generator — AllTools",
  description: "Generate customizable PNG and SVG QR codes locally in your browser.",
  alternates: { canonical: "/tools/qr-code-generator" },
};

export default function Page() {
  return <WebUtilityClient toolId="qr-code-generator" />;
}
