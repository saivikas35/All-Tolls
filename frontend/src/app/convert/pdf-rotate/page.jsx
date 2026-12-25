import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Rotate PDF — AllTools",
  description: "Rotate all pages or selected page ranges in a PDF document.",
  alternates: { canonical: "/convert/pdf-rotate" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-rotate" />;
}
