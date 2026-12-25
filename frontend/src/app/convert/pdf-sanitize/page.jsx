import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Sanitize PDF — AllTools",
  description: "Remove embedded JavaScript, OpenAction scripts, URI links, attachments, and metadata from PDFs.",
  alternates: { canonical: "/convert/pdf-sanitize" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-sanitize" />;
}
