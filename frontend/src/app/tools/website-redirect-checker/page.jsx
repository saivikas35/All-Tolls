import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Website Redirect Checker — AllTools",
  description: "Trace full HTTP redirect chains and verify destination status codes.",
  alternates: { canonical: "/tools/website-redirect-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="website-redirect-checker" />;
}
