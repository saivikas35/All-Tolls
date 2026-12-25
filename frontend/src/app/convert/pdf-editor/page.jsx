import PdfEditorClient from "@/components/tools/PdfEditorClient";

export const metadata = {
  title: "Interactive PDF Editor — AllTools",
  description: "Add text, draw freehand, highlight, whiteout, add shapes and signatures locally in your browser.",
  alternates: { canonical: "/convert/pdf-editor" },
};

export default function Page() {
  return <PdfEditorClient toolId="pdf-editor" />;
}
