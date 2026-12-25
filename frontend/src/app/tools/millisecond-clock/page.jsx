import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Millisecond Clock — AllTools",
  description: "Live millisecond-precision digital clock with Epoch ms and ISO 8601 output.",
  alternates: { canonical: "/tools/millisecond-clock" },
};

export default function Page() {
  return <TimeDateToolClient toolId="millisecond-clock" />;
}
