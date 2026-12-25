import PdfAdvancedClient from "@/components/tools/PdfAdvancedClient";

export const metadata = {
  title: "Add PDF Watermark — AllTools",
  description: "Overlay custom text watermarks with angle, color, and opacity options.",
  alternates: { canonical: "/convert/pdf-watermark" },
};

export default function Page() {
  return <PdfAdvancedClient toolId="pdf-watermark" />;
}
