import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Flipper — AllTools",
  description: "Flip and mirror images horizontally or vertically in your browser.",
  alternates: { canonical: "/convert/image-flipper" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-flipper" />;
}
