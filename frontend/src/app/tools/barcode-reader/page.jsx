import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "Barcode Reader — AllTools",
  description: "Scan and decode 1D and 2D barcodes locally from images or camera frames.",
  alternates: { canonical: "/tools/barcode-reader" },
};

export default function Page() {
  return <WebUtilityClient toolId="barcode-reader" />;
}
