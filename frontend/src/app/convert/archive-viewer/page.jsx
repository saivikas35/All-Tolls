import ArchiveAdvancedClient from "@/components/tools/ArchiveAdvancedClient";

export const metadata = {
  title: "Archive Viewer & Extractor — AllTools",
  description: "Inspect contents of ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, and RAR archives and extract as ZIP.",
  alternates: { canonical: "/convert/archive-viewer" },
};

export default function Page() {
  return <ArchiveAdvancedClient toolId="archive-viewer" />;
}
