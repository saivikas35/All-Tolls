import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image Color Analyzer — AllTools",
  description: "Extract dominant colors, HEX/RGB palette, and brightness locally.",
  alternates: { canonical: "/convert/image-color-analyzer" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-color-analyzer" />;
}
