import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Format Detector — AllTools",
  description: "Identify true image format using binary magic-byte signatures.",
  alternates: { canonical: "/convert/image-format-detector" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-format-detector" />;
}
