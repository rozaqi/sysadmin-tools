"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [host, setHost] = React.useState("localhost");
  const [port, setPort] = React.useState("5432");
  const [user, setUser] = React.useState("postgres");
  const [database, setDatabase] = React.useState("mydb");
  const [format, setFormat] = React.useState<"c" | "p" | "d" | "t">("c");
  const [allDatabases, setAllDatabases] = React.useState(false);
  const [clean, setClean] = React.useState(false);
  const [createDB, setCreateDB] = React.useState(false);
  const [noOwner, setNoOwner] = React.useState(true);
  const [noPriv, setNoPriv] = React.useState(false);
  const [jobs, setJobs] = React.useState(2);
  const [outputName, setOutputName] = React.useState("backup");

  const command = React.useMemo(() => {
    const date = "$(date +%F)";
    if (allDatabases) {
      return `PGPASSWORD=*** pg_dumpall -h ${host} -p ${port} -U ${user} > ${outputName}_${date}.sql`;
    }
    const ext = format === "c" ? "dump" : format === "t" ? "tar" : format === "d" ? "dir" : "sql";
    const flags = [
      `-h ${host}`,
      `-p ${port}`,
      `-U ${user}`,
      `-F ${format}`,
    ];
    if (clean) flags.push("--clean");
    if (createDB) flags.push("--create");
    if (noOwner) flags.push("--no-owner");
    if (noPriv) flags.push("--no-privileges");
    if (format === "d") flags.push(`-j ${jobs}`);
    const out = format === "d" ? `${outputName}_${date}` : `${outputName}_${date}.${ext}`;
    return `PGPASSWORD=*** pg_dump ${flags.join(" ")} -d ${database} -f ${out}`;
  }, [host, port, user, database, format, allDatabases, clean, createDB, noOwner, noPriv, jobs, outputName]);

  return (
    <ToolLayout slug="postgresql-dump">
      <Card>
        <CardHeader>
          <CardTitle>Connection</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Host" value={host} onChange={setHost} />
          <F label="Port" value={port} onChange={setPort} />
          <F label="User" value={user} onChange={setUser} />
          <F label="Database" value={database} onChange={setDatabase} />
          <F label="Output prefix" value={outputName} onChange={setOutputName} />
          <div className="space-y-2">
            <Label>Format</Label>
            <Select value={format} onChange={(e) => setFormat(e.target.value as any)}>
              <option value="c">Custom (.dump)</option>
              <option value="p">Plain SQL</option>
              <option value="t">Tar</option>
              <option value="d">Directory (parallel)</option>
            </Select>
          </div>
          {format === "d" && (
            <div className="space-y-2">
              <Label>Parallel jobs</Label>
              <Input
                type="number"
                value={jobs}
                onChange={(e) => setJobs(Number(e.target.value) || 1)}
              />
            </div>
          )}
          <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Toggle label="All databases (pg_dumpall)" checked={allDatabases} onChange={setAllDatabases} />
            <Toggle label="--clean" checked={clean} onChange={setClean} />
            <Toggle label="--create" checked={createDB} onChange={setCreateDB} />
            <Toggle label="--no-owner" checked={noOwner} onChange={setNoOwner} />
            <Toggle label="--no-privileges" checked={noPriv} onChange={setNoPriv} />
          </div>
        </CardContent>
      </Card>

      <CodeOutput title="pg_dump command" value={command} />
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
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="text-sm">{label}</span>
    </label>
  );
}
