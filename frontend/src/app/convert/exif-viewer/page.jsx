import ImageAdvancedClient from "@/components/tools/ImageAdvancedClient";

export const metadata = {
  title: "EXIF Viewer — AllTools",
  description: "View camera EXIF metadata and export EXIF-stripped privacy-safe images.",
  alternates: { canonical: "/convert/exif-viewer" },
};

export default function Page() {
  return <ImageAdvancedClient toolId="exif-viewer" />;
}
