import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "PDF Metadata Editor — AllTools",
  description: "Edit or clear PDF Title, Author, Subject, Keywords, and Creator metadata.",
  alternates: { canonical: "/convert/pdf-metadata-editor" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-metadata-editor" />;
}
