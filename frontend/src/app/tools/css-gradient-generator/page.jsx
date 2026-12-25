import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "CSS Gradient Generator — AllTools",
  description: "Design linear, radial, and conic CSS gradients with live preview.",
  alternates: { canonical: "/tools/css-gradient-generator" },
};

export default function Page() {
  return <DevToolClient toolId="css-gradient-generator" />;
}
