import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Booklet PDF Maker — AllTools",
  description: "Impose PDF pages in 2-up saddle-stitch booklet order for double-sided printing.",
  alternates: { canonical: "/convert/pdf-booklet" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-booklet" />;
}
