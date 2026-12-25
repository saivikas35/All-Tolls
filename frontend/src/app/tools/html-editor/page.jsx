import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "HTML Editor — AllTools",
  description: "Write, format, and preview HTML/CSS live with downloadable export.",
  alternates: { canonical: "/tools/html-editor" },
};

export default function Page() {
  return <WebUtilityClient toolId="html-editor" />;
}
