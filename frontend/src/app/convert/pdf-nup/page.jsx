import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "N-Up / Multi-Page Layout PDF — AllTools",
  description: "Arrange 2, 4, 6, or 9 PDF pages per sheet cleanly.",
  alternates: { canonical: "/convert/pdf-nup" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-nup" />;
}
