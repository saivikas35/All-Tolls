import ArchiveAdvancedClient from "@/components/tools/ArchiveAdvancedClient";

export const metadata = {
  title: "Create Encrypted ZIP Archive — AllTools",
  description: "Bundle multiple files into a ZIP archive with optional AES-256 encryption.",
  alternates: { canonical: "/convert/zip-create" },
};

export default function Page() {
  return <ArchiveAdvancedClient toolId="zip-create" />;
}
