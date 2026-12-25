import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Blur Tool — AllTools",
  description: "Apply adjustable blur effects to images locally and download.",
  alternates: { canonical: "/convert/image-blur" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-blur" />;
}
