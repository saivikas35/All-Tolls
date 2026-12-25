import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "Barcode Generator — AllTools",
  description: "Generate CODE128, EAN-13, UPC-A, CODE39, and ITF-14 barcodes as PNG or SVG.",
  alternates: { canonical: "/tools/barcode-generator" },
};

export default function Page() {
  return <WebUtilityClient toolId="barcode-generator" />;
}
