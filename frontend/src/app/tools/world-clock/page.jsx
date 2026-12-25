import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "World Clock — AllTools",
  description: "Track live current time and dates across global cities and IANA time zones.",
  alternates: { canonical: "/tools/world-clock" },
};

export default function Page() {
  return <TimeDateToolClient toolId="world-clock" />;
}
