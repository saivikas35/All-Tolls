import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Reorder PDF Pages — AllTools",
  description: "Preview thumbnails and reorder PDF pages into any sequence.",
  alternates: { canonical: "/convert/pdf-reorder" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-reorder" />;
}
