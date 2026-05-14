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
  const [user, setUser] = React.useState("app_user");
  const [password, setPassword] = React.useState("changeMe!2026");
  const [database, setDatabase] = React.useState("mydb");
  const [schema, setSchema] = React.useState("public");
  const [createDb, setCreateDb] = React.useState(true);
  const [scope, setScope] = React.useState<"owner" | "rw" | "ro">("rw");

  const sql = React.useMemo(() => {
    const lines: string[] = [];
    lines.push("-- Run as superuser (e.g. postgres)");
    lines.push(
      `CREATE ROLE ${user} WITH LOGIN PASSWORD '${password}' NOSUPERUSER NOCREATEDB NOCREATEROLE;`
    );
    if (createDb) {
      lines.push(`CREATE DATABASE ${database} OWNER ${scope === "owner" ? user : "postgres"};`);
    }
    lines.push(`\\c ${database}`);

    if (scope === "owner") {
      lines.push(`ALTER DATABASE ${database} OWNER TO ${user};`);
      lines.push(`GRANT ALL PRIVILEGES ON DATABASE ${database} TO ${user};`);
      lines.push(`GRANT ALL ON SCHEMA ${schema} TO ${user};`);
    } else if (scope === "rw") {
      lines.push(`GRANT CONNECT ON DATABASE ${database} TO ${user};`);
      lines.push(`GRANT USAGE, CREATE ON SCHEMA ${schema} TO ${user};`);
      lines.push(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${schema} TO ${user};`);
      lines.push(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${schema} TO ${user};`);
      lines.push(
        `ALTER DEFAULT PRIVILEGES IN SCHEMA ${schema} GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${user};`
      );
      lines.push(
        `ALTER DEFAULT PRIVILEGES IN SCHEMA ${schema} GRANT USAGE, SELECT ON SEQUENCES TO ${user};`
      );
    } else {
      lines.push(`GRANT CONNECT ON DATABASE ${database} TO ${user};`);
      lines.push(`GRANT USAGE ON SCHEMA ${schema} TO ${user};`);
      lines.push(`GRANT SELECT ON ALL TABLES IN SCHEMA ${schema} TO ${user};`);
      lines.push(`GRANT SELECT ON ALL SEQUENCES IN SCHEMA ${schema} TO ${user};`);
      lines.push(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${schema} GRANT SELECT ON TABLES TO ${user};`);
      lines.push(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${schema} GRANT SELECT ON SEQUENCES TO ${user};`);
    }
    return lines.join("\n");
  }, [user, password, database, schema, createDb, scope]);

  return (
    <ToolLayout slug="postgresql-user">
      <Card>
        <CardHeader>
          <CardTitle>Role</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Username (role)" value={user} onChange={setUser} />
          <F label="Password" value={password} onChange={setPassword} />
          <F label="Database" value={database} onChange={setDatabase} />
          <F label="Schema" value={schema} onChange={setSchema} />
          <div className="space-y-2">
            <Label>Privileges</Label>
            <Select value={scope} onChange={(e) => setScope(e.target.value as any)}>
              <option value="owner">Owner</option>
              <option value="rw">Read/Write app user</option>
              <option value="ro">Read only</option>
            </Select>
          </div>
          <label className="flex items-center gap-2 mt-7">
            <Checkbox checked={createDb} onChange={(e) => setCreateDb(e.target.checked)} />
            <span className="text-sm">Create database</span>
          </label>
        </CardContent>
      </Card>

      <CodeOutput title="PostgreSQL SQL" value={sql} />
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
