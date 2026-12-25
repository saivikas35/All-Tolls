import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "PDF Metadata Viewer — AllTools",
  description: "View PDF properties, author, dates, encryption status, and page sizes.",
  alternates: { canonical: "/convert/pdf-metadata-viewer" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-metadata-viewer" />;
}
