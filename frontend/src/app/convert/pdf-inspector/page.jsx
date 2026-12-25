import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "PDF Inspector — AllTools",
  description: "Audit PDF version, fonts, interactive form fields, links, images, metadata, and security triggers.",
  alternates: { canonical: "/convert/pdf-inspector" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-inspector" />;
}
