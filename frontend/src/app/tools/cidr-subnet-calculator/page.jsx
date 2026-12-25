import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "CIDR / IPv4 Subnet Calculator — AllTools",
  description: "Compute network, broadcast, netmask, wildcard, host range, and binary IPv4 masks.",
  alternates: { canonical: "/tools/cidr-subnet-calculator" },
};

export default function Page() {
  return <ItCyberClient toolId="cidr-subnet-calculator" />;
}
