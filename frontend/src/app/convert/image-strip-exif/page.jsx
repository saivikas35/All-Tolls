import ImageProClient from "@/components/tools/ImageProClient";

export const metadata = {
  title: "Strip EXIF & Auto-Orient — AllTools",
  description: "Remove GPS, camera, and EXIF metadata safely while auto-orienting photos.",
  alternates: { canonical: "/convert/image-strip-exif" },
};

export default function Page() {
  return <ImageProClient toolId="image-strip-exif" />;
}
