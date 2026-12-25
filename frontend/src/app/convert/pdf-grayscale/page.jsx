import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Grayscale / B&W PDF — AllTools",
  description: "Convert color PDFs into grayscale or high-contrast black and white pages.",
  alternates: { canonical: "/convert/pdf-grayscale" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-grayscale" />;
}
