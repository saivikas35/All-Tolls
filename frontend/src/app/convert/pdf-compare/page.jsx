import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Compare PDF Files — AllTools",
  description: "Compare text changes between two PDF documents page-by-page.",
  alternates: { canonical: "/convert/pdf-compare" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-compare" />;
}
