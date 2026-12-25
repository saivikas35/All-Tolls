import SeoNetClient from "@/components/tools/SeoNetClient";

export const metadata = {
  title: "Redirect Checker — AllTools",
  description: "Trace HTTP redirect chains (301/302/307/308) and final destination URLs.",
  alternates: { canonical: "/tools/redirect-checker" },
};

export default function Page() {
  return <SeoNetClient toolId="redirect-checker" />;
}
