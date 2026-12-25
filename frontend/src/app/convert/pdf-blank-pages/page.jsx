import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Remove / Insert Blank Pages — AllTools",
  description: "Auto-detect and remove blank scanned pages or insert blank pages into a PDF.",
  alternates: { canonical: "/convert/pdf-blank-pages" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-blank-pages" />;
}
