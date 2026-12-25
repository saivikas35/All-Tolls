import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Extract PDF Pages — AllTools",
  description: "Extract specific pages from a PDF into a new PDF or ZIP archive.",
  alternates: { canonical: "/convert/pdf-extract-pages" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-extract-pages" />;
}
