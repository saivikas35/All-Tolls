import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "Image to Base64 — AllTools",
  description: "Convert images to Base64 strings, Data URIs, HTML, and CSS snippets.",
  alternates: { canonical: "/convert/image-to-base64" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="image-to-base64" />;
}
