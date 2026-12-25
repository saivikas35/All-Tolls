import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Unix Timestamp Converter — AllTools",
  description: "Convert Unix timestamps in seconds or milliseconds to UTC, local, and ISO dates.",
  alternates: { canonical: "/tools/unix-timestamp-converter" },
};

export default function Page() {
  return <TimeDateToolClient toolId="unix-timestamp-converter" />;
}
