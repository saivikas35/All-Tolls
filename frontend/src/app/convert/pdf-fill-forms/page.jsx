import PdfEditorClient from "@/components/tools/PdfEditorClient";

export const metadata = {
  title: "PDF Form Filler — AllTools",
  description: "Fill interactive PDF AcroForm fields locally in your browser with optional flatten on save.",
  alternates: { canonical: "/convert/pdf-fill-forms" },
};

export default function Page() {
  return <PdfEditorClient toolId="pdf-fill-forms" />;
}
