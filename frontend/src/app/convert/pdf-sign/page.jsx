import PdfEditorClient from "@/components/tools/PdfEditorClient";

export const metadata = {
  title: "Sign PDF — AllTools",
  description: "Draw, type, or upload a signature and sign any PDF page locally in your browser.",
  alternates: { canonical: "/convert/pdf-sign" },
};

export default function Page() {
  return <PdfEditorClient toolId="pdf-sign" />;
}
