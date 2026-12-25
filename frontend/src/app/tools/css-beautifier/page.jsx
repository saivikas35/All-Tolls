import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "CSS Beautifier — AllTools",
  description: "Format compressed CSS into readable, properly indented styles.",
  alternates: { canonical: "/tools/css-beautifier" },
};

export default function Page() {
  return <DevToolClient toolId="css-beautifier" />;
}
