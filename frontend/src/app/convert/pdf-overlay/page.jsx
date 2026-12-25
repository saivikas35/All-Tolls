import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Overlay / Stamp PDF — AllTools",
  description: "Overlay or underlay a letterhead or stamp PDF onto a base PDF.",
  alternates: { canonical: "/convert/pdf-overlay" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-overlay" />;
}
