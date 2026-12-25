import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "PDF to PNG — AllTools",
  description: "Convert PDF pages into crisp lossless PNG images.",
  alternates: { canonical: "/convert/pdf-to-png" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-to-png" />;
}
