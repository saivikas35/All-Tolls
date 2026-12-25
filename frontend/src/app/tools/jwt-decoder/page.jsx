import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "JWT Decoder & Inspector — AllTools",
  description: "Decode JWT headers, payloads, claims, and expiration timestamps locally.",
  alternates: { canonical: "/tools/jwt-decoder" },
};

export default function Page() {
  return <ItCyberClient toolId="jwt-decoder" />;
}
