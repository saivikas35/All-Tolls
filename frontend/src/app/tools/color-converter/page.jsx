import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "Color Code Converter — AllTools",
  description: "Convert HEX, RGB, HSL, HSV, and CMYK colors with WCAG contrast ratios.",
  alternates: { canonical: "/tools/color-converter" },
};

export default function Page() {
  return <DevToolClient toolId="color-converter" />;
}
