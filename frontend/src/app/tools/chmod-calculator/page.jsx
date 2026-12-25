import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "Chmod Permissions Calculator — AllTools",
  description: "Calculate Unix Owner/Group/Public rwx permissions to octal and symbolic modes.",
  alternates: { canonical: "/tools/chmod-calculator" },
};

export default function Page() {
  return <ItCyberClient toolId="chmod-calculator" />;
}
