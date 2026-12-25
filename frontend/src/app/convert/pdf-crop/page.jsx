import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Crop PDF — AllTools",
  description: "Trim margins across selected or all pages in a PDF document.",
  alternates: { canonical: "/convert/pdf-crop" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-crop" />;
}
