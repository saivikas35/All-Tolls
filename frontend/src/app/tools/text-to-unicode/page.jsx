import EncodingToolClient from "@/components/tools/EncodingToolClient";

export const metadata = {
  title: "Text to Unicode — AllTools",
  description: "Convert text characters into Unicode escape sequences.",
  alternates: { canonical: "/tools/text-to-unicode" },
};

export default function Page() {
  return <EncodingToolClient toolGroup="unicode" initialMode="encode" customTitle="Text to Unicode" />;
}
