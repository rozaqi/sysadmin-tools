"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [user, setUser] = React.useState("appuser");
  const [host, setHost] = React.useState("%");
  const [password, setPassword] = React.useState("changeMe!2026");
  const [database, setDatabase] = React.useState("mydb");
  const [scope, setScope] = React.useState<"all" | "rw" | "ro" | "custom">("rw");
  const [custom, setCustom] = React.useState("SELECT, INSERT, UPDATE, DELETE");

  const sql = React.useMemo(() => {
    const u = `'${user}'@'${host}'`;
    const grants =
      scope === "all"
        ? "ALL PRIVILEGES"
        : scope === "rw"
        ? "SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES"
        : scope === "ro"
        ? "SELECT, SHOW VIEW"
        : custom;

    const target = database === "*" ? "*.*" : `\`${database}\`.*`;

    return [
      `-- Run as a privileged user`,
      `CREATE USER IF NOT EXISTS ${u} IDENTIFIED BY '${password}';`,
      `GRANT ${grants} ON ${target} TO ${u};`,
      `FLUSH PRIVILEGES;`,
    ].join("\n");
  }, [user, host, password, database, scope, custom]);

  return (
    <ToolLayout slug="mysql-user">
      <Card>
        <CardHeader>
          <CardTitle>User</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Username" value={user} onChange={setUser} />
          <F label="Host" value={host} onChange={setHost} />
          <F label="Password" value={password} onChange={setPassword} />
          <F label="Database (or *)" value={database} onChange={setDatabase} />
          <div className="space-y-2">
            <Label>Privileges</Label>
            <Select value={scope} onChange={(e) => setScope(e.target.value as any)}>
              <option value="all">ALL PRIVILEGES</option>
              <option value="rw">Read/Write app user</option>
              <option value="ro">Read only</option>
              <option value="custom">Custom</option>
            </Select>
          </div>
          {scope === "custom" && (
            <div className="space-y-2 sm:col-span-1">
              <Label>Custom grants</Label>
              <Input value={custom} onChange={(e) => setCustom(e.target.value)} />
            </div>
          )}
        </CardContent>
      </Card>

      <CodeOutput title="MySQL SQL" value={sql} />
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
