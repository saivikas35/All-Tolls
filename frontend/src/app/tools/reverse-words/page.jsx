import TextToolClient from "@/components/tools/TextToolClient";

export const metadata = {
  title: "Reverse Words — AllTools",
  description: "Reverse word order per line or reverse characters inside each word.",
  alternates: { canonical: "/tools/reverse-words" },
};

export default function Page() {
  return <TextToolClient toolId="reverse-words" />;
}
