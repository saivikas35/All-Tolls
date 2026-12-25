import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "ASCII to Text — AllTools",
  description: "Decode ASCII decimal, hexadecimal, or octal codes back to text.",
  alternates: { canonical: "/tools/ascii-to-text" },
};

export default function Page() {
  return <TextToolClient toolId="ascii-to-text" />;
}
