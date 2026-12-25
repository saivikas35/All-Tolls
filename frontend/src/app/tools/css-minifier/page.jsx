import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "CSS Minifier — AllTools",
  description: "Minify CSS stylesheets and reduce file size locally.",
  alternates: { canonical: "/tools/css-minifier" },
};

export default function Page() {
  return <DevToolClient toolId="css-minifier" />;
}
