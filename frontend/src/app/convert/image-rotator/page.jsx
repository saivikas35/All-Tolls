import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Rotator — AllTools",
  description: "Rotate images by 90°, 180°, 270°, or custom angles locally.",
  alternates: { canonical: "/convert/image-rotator" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-rotator" />;
}
