import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Add Page Numbers to PDF — AllTools",
  description: "Insert customizable page numbers across every page of a PDF.",
  alternates: { canonical: "/convert/pdf-page-numbers" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-page-numbers" />;
}
