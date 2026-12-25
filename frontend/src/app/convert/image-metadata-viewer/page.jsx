import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Metadata Viewer — AllTools",
  description: "Inspect PNG, JPEG, WEBP, GIF, and BMP header metadata locally.",
  alternates: { canonical: "/convert/image-metadata-viewer" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-metadata-viewer" />;
}
