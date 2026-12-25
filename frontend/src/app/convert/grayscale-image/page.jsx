import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Grayscale Image Converter — AllTools",
  description: "Convert color images to luminance-accurate grayscale locally.",
  alternates: { canonical: "/convert/grayscale-image" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="grayscale-image" />;
}
