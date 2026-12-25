import PdfStirlingClient from "@/components/tools/PdfStirlingClient";

export const metadata = {
  title: "Redact PDF — AllTools",
  description: "Permanently scrub keywords, emails, phone numbers, and custom boxes from PDF documents.",
  alternates: { canonical: "/convert/pdf-redact" },
};

export default function Page() {
  return <PdfStirlingClient toolId="pdf-redact" />;
}
