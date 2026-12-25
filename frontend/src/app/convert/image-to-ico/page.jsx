import ImageProClient from "@/components/tools/ImageProClient";

export const metadata = {
  title: "Image to ICO / AVIF / TIFF — AllTools",
  description: "Convert images into multi-resolution ICO icons or AVIF, BMP, TIFF, and WEBP files.",
  alternates: { canonical: "/convert/image-to-ico" },
};

export default function Page() {
  return <ImageProClient toolId="image-to-ico" />;
}
