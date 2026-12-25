import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "TOTP / 2FA Authenticator Generator — AllTools",
  description: "Generate Base32 secrets, otpauth QR codes, and live 6-digit RFC 6238 TOTP codes.",
  alternates: { canonical: "/tools/totp-generator" },
};

export default function Page() {
  return <ItCyberClient toolId="totp-generator" />;
}
