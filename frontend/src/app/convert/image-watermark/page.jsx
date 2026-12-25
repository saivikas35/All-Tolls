import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Watermark — AllTools",
  description: "Add text or tiled watermarks onto images locally.",
  alternates: { canonical: "/convert/image-watermark" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-watermark" />;
}
