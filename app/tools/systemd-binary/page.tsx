"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [name, setName] = React.useState("myapp");
  const [description, setDescription] = React.useState("My Application");
  const [exec, setExec] = React.useState("/usr/local/bin/myapp --port 8080");
  const [user, setUser] = React.useState("myapp");
  const [group, setGroup] = React.useState("myapp");
  const [workdir, setWorkdir] = React.useState("/opt/myapp");
  const [restart, setRestart] = React.useState("on-failure");
  const [envFile, setEnvFile] = React.useState("/etc/myapp/myapp.env");
  const [environment, setEnvironment] = React.useState("PORT=8080\nNODE_ENV=production");
  const [hardening, setHardening] = React.useState(true);
  const [after, setAfter] = React.useState("network-online.target");

  const config = React.useMemo(() => {
    const envLines = environment
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `Environment=${l}`)
      .join("\n");

    const hardLines = hardening
      ? [
          "NoNewPrivileges=true",
          "ProtectSystem=strict",
          "ProtectHome=true",
          "PrivateTmp=true",
          "PrivateDevices=true",
          "ProtectKernelTunables=true",
          "ProtectKernelModules=true",
          "ProtectControlGroups=true",
          "RestrictNamespaces=true",
          "RestrictRealtime=true",
          "LockPersonality=true",
          "MemoryDenyWriteExecute=true",
        ].join("\n")
      : "";

    return [
      "[Unit]",
      `Description=${description}`,
      `After=${after}`,
      `Wants=${after}`,
      "",
      "[Service]",
      "Type=simple",
      `User=${user}`,
      `Group=${group}`,
      `WorkingDirectory=${workdir}`,
      envFile ? `EnvironmentFile=-${envFile}` : "",
      envLines,
      `ExecStart=${exec}`,
      `Restart=${restart}`,
      "RestartSec=5",
      "StandardOutput=journal",
      "StandardError=journal",
      "",
      hardLines,
      "",
      "[Install]",
      "WantedBy=multi-user.target",
    ]
      .filter(Boolean)
      .join("\n");
  }, [name, description, exec, user, group, workdir, restart, envFile, environment, hardening, after]);

  return (
    <ToolLayout slug="systemd-binary">
      <Card>
        <CardHeader>
          <CardTitle>Service</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Service name" value={name} onChange={setName} />
          <F label="Description" value={description} onChange={setDescription} />
          <F label="ExecStart" value={exec} onChange={setExec} />
          <F label="WorkingDirectory" value={workdir} onChange={setWorkdir} />
          <F label="User" value={user} onChange={setUser} />
          <F label="Group" value={group} onChange={setGroup} />
          <F label="EnvironmentFile (optional)" value={envFile} onChange={setEnvFile} />
          <F label="After" value={after} onChange={setAfter} />
          <div className="space-y-2">
            <Label>Restart</Label>
            <Select value={restart} onChange={(e) => setRestart(e.target.value)}>
              <option value="always">always</option>
              <option value="on-failure">on-failure</option>
              <option value="on-abnormal">on-abnormal</option>
              <option value="no">no</option>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Inline environment (KEY=value, one per line)</Label>
            <Textarea
              rows={4}
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
            <Checkbox checked={hardening} onChange={(e) => setHardening(e.target.checked)} />
            <span className="text-sm">Apply hardening (recommended)</span>
          </label>
        </CardContent>
      </Card>

      <CodeOutput title={`/etc/systemd/system/${name}.service`} value={config} />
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
