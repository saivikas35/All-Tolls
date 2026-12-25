import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Base64 to Image — AllTools",
  description: "Decode Base64 image strings back into downloadable image files.",
  alternates: { canonical: "/convert/base64-to-image" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="base64-to-image" />;
}
