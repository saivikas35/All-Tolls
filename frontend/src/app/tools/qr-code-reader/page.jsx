import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "QR Code Reader — AllTools",
  description: "Decode QR codes from uploaded images or live camera capture locally.",
  alternates: { canonical: "/tools/qr-code-reader" },
};

export default function Page() {
  return <WebUtilityClient toolId="qr-code-reader" />;
}
