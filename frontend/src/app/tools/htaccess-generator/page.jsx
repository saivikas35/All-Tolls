import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: ".htaccess Generator — AllTools",
  description: "Generate Apache .htaccess rules for HTTPS, caching, compression, and security headers.",
  alternates: { canonical: "/tools/htaccess-generator" },
};

export default function Page() {
  return <DevToolClient toolId="htaccess-generator" />;
}
