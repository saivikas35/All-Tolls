import UnitConverterClient from "@/components/tools/UnitConverterClient";

export const metadata = {
  title: "Data Storage Converter — AllTools",
  description: "Convert bits, bytes, KB, MB, GB, TB, KiB, MiB, GiB, and TiB.",
  alternates: { canonical: "/tools/data-storage-converter" },
};

export default function Page() {
  return <UnitConverterClient toolId="data-storage-converter" />;
}
