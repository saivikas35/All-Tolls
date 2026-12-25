import SecurityToolClient from "@/components/tools/SecurityToolClient";

export const metadata = {
  title: "File Hash Checker — AllTools",
  description: "Compute SHA-256, SHA-512, SHA-384, and legacy SHA-1 hashes for local files.",
  alternates: { canonical: "/tools/file-hash-checker" },
};

export default function Page() {
  return <SecurityToolClient toolId="file-hash-checker" />;
}
