import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "Cipher & Morse Code Converter — AllTools",
  description: "Encode and decode ROT13, Caesar Cipher shifts, Atbash, and Morse Code.",
  alternates: { canonical: "/tools/cipher-morse-converter" },
};

export default function Page() {
  return <ItCyberClient toolId="cipher-morse-converter" />;
}
