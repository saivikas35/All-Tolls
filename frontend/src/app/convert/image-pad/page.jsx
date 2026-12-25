import ImageProClient from "@/components/tools/ImageProClient";

export const metadata = {
  title: "Extend & Pad Image — AllTools",
  description: "Pad images to square, 16:9, 4:5, or 9:16 aspect ratios with custom colors or blurred backgrounds.",
  alternates: { canonical: "/convert/image-pad" },
};

export default function Page() {
  return <ImageProClient toolId="image-pad" />;
}
