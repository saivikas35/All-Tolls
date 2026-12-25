import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "PDF Page Counter — AllTools",
  description: "Count pages across single or multiple PDF files instantly.",
  alternates: { canonical: "/convert/pdf-page-counter" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-page-counter" />;
}
