import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Extract Images from PDF — AllTools",
  description: "Extract all embedded raster images inside a PDF into a downloadable ZIP archive.",
  alternates: { canonical: "/convert/pdf-extract-images" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-extract-images" />;
}
