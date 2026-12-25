import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "PDF to Text & Markdown — AllTools",
  description: "Extract clean reading-order plain text or Markdown from PDF documents.",
  alternates: { canonical: "/convert/pdf-to-text" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-to-text" />;
}
