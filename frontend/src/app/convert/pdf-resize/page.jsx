import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Resize PDF Pages — AllTools",
  description: "Scale PDF pages to standard paper sizes (A4, Letter, Legal, A3, A5) or custom percentages.",
  alternates: { canonical: "/convert/pdf-resize" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-resize" />;
}
