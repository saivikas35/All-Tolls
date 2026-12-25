import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Countdown Timer — AllTools",
  description: "Customizable online countdown timer with presets and completion notification.",
  alternates: { canonical: "/tools/countdown-timer" },
};

export default function Page() {
  return <TimeDateToolClient toolId="countdown-timer" />;
}
