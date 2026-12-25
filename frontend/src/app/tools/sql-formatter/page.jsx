import DevToolClient from "@/components/tools/DevToolClient";

export const metadata = {
  title: "SQL Formatter — AllTools",
  description: "Format SQL queries with clean clause alignment and keyword casing.",
  alternates: { canonical: "/tools/sql-formatter" },
};

export default function Page() {
  return <DevToolClient toolId="sql-formatter" />;
}
