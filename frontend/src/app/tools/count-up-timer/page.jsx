import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Count Up Timer — AllTools",
  description: "Track elapsed time from zero or count up since any custom date and time.",
  alternates: { canonical: "/tools/count-up-timer" },
};

export default function Page() {
  return <TimeDateToolClient toolId="count-up-timer" />;
}
