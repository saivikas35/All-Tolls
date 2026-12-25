import ImageProClient from "@/components/tools/ImageProClient";

export const metadata = {
  title: "Visual Image Optimizer — AllTools",
  description: "Compare original vs compressed JPEG, WEBP, and PNG side by side with live size savings.",
  alternates: { canonical: "/convert/image-compare-optimize" },
};

export default function Page() {
  return <ImageProClient toolId="image-compare-optimize" />;
}
