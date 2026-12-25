import WebUtilityClient from "@/components/tools/WebUtilityClient";

export const metadata = {
  title: "HTML Previewer — AllTools",
  description: "Preview raw HTML and CSS safely inside a sandboxed iframe.",
  alternates: { canonical: "/tools/html-previewer" },
};

export default function Page() {
  return <WebUtilityClient toolId="html-previewer" />;
}
