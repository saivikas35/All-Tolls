import PdfEditorClient from "@/components/tools/PdfEditorClient";

export const metadata = {
  title: "Flatten PDF — AllTools",
  description: "Flatten fillable PDF forms and interactive fields into static non-editable pages.",
  alternates: { canonical: "/convert/pdf-flatten" },
};

export default function Page() {
  return <PdfEditorClient toolId="pdf-flatten" />;
}
