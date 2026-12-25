import ItCyberClient from "@/components/tools/ItCyberClient";

export const metadata = {
  title: "Hex Dump & Binary Inspector — AllTools",
  description: "Inspect hex offsets, ASCII columns, and magic-byte signatures for any file.",
  alternates: { canonical: "/tools/hex-dump-viewer" },
};

export default function Page() {
  return <ItCyberClient toolId="hex-dump-viewer" />;
}
