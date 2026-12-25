import TimeDateToolClient from "@/components/tools/TimeDateToolClient";

export const metadata = {
  title: "Working Days Calculator — AllTools",
  description: "Count business days excluding weekends and holidays or add business days.",
  alternates: { canonical: "/tools/working-days-calculator" },
};

export default function Page() {
  return <TimeDateToolClient toolId="working-days-calculator" />;
}
