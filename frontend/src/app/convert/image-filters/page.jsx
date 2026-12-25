import ImageProClient from "@/components/tools/ImageProClient";

export const metadata = {
  title: "Image Color Adjust & Filters — AllTools",
  description: "Adjust brightness, contrast, saturation, hue, sepia, invert, and duotone filters locally in browser.",
  alternates: { canonical: "/convert/image-filters" },
};

export default function Page() {
  return <ImageProClient toolId="image-filters" />;
}
