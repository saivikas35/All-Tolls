import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Pixelator — AllTools",
  description: "Apply adjustable pixelation mosaic effects locally via Canvas.",
  alternates: { canonical: "/convert/image-pixelator" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-pixelator" />;
}
