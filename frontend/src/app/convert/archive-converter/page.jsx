import ArchiveAdvancedClient from "@/components/tools/ArchiveAdvancedClient";

export const metadata = {
  title: "Universal Archive Converter — AllTools",
  description: "Convert cleanly between ZIP, 7Z, TAR, TAR.GZ, and TAR.BZ2 archives.",
  alternates: { canonical: "/convert/archive-converter" },
};

export default function Page() {
  return <ArchiveAdvancedClient toolId="archive-converter" />;
}
