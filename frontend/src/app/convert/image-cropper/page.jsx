import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Cropper — AllTools",
  description: "Crop images locally with aspect ratio presets or pixel coordinates.",
  alternates: { canonical: "/convert/image-cropper" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-cropper" />;
}
