import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Binary to Text — AllTools",
  description: "Decode 8-bit binary strings into UTF-8 text.",
  alternates: { canonical: "/tools/binary-to-text" },
};

export default function Page() {
  return <TextToolClient toolId="binary-to-text" />;
}
