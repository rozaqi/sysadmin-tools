"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [host, setHost] = React.useState("localhost");
  const [port, setPort] = React.useState("3306");
  const [user, setUser] = React.useState("root");
  const [database, setDatabase] = React.useState("mydb");
  const [allDatabases, setAllDatabases] = React.useState(false);
  const [routines, setRoutines] = React.useState(true);
  const [triggers, setTriggers] = React.useState(true);
  const [events, setEvents] = React.useState(true);
  const [singleTransaction, setSingleTransaction] = React.useState(true);
  const [gzip, setGzip] = React.useState(true);
  const [output, setOutput] = React.useState("backup");

  const command = React.useMemo(() => {
    const flags = [
      `-h ${host}`,
      `-P ${port}`,
      `-u ${user}`,
      "-p",
      "--default-character-set=utf8mb4",
    ];
    if (singleTransaction) flags.push("--single-transaction");
    if (routines) flags.push("--routines");
    if (triggers) flags.push("--triggers");
    if (events) flags.push("--events");
    flags.push("--quick", "--lock-tables=false");
    const target = allDatabases ? "--all-databases" : database;
    const date = "$(date +%F)";
    if (gzip) {
      return `mysqldump ${flags.join(" ")} ${target} | gzip > ${output}_${date}.sql.gz`;
    }
    return `mysqldump ${flags.join(" ")} ${target} > ${output}_${date}.sql`;
  }, [host, port, user, database, allDatabases, routines, triggers, events, singleTransaction, gzip, output]);

  return (
    <ToolLayout slug="mysql-dump">
      <Card>
        <CardHeader>
          <CardTitle>Connection</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Host" value={host} onChange={setHost} />
          <F label="Port" value={port} onChange={setPort} />
          <F label="User" value={user} onChange={setUser} />
          <F label="Database" value={database} onChange={setDatabase} />
          <F label="Output filename prefix" value={output} onChange={setOutput} />
          <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Toggle label="All databases" checked={allDatabases} onChange={setAllDatabases} />
            <Toggle label="Routines" checked={routines} onChange={setRoutines} />
            <Toggle label="Triggers" checked={triggers} onChange={setTriggers} />
            <Toggle label="Events" checked={events} onChange={setEvents} />
            <Toggle label="Single transaction" checked={singleTransaction} onChange={setSingleTransaction} />
            <Toggle label="Compress (gzip)" checked={gzip} onChange={setGzip} />
          </div>
        </CardContent>
      </Card>

      <CodeOutput title="mysqldump command" value={command} />
    </ToolLayout>
  );
}

function F({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = React.useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="text-sm">{label}</span>
    </label>
  );
}
