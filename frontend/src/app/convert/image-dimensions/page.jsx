import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Dimensions Checker — AllTools",
  description: "Inspect image pixel dimensions, aspect ratio, megapixels, and size.",
  alternates: { canonical: "/convert/image-dimensions" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-dimensions" />;
}
