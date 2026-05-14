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
  const [name, setName] = React.useState("mypyapp");
  const [description, setDescription] = React.useState("My Python Application");
  const [appDir, setAppDir] = React.useState("/opt/mypyapp");
  const [venv, setVenv] = React.useState("/opt/mypyapp/.venv");
  const [module, setModule] = React.useState("app:app");
  const [appType, setAppType] = React.useState<"gunicorn" | "uvicorn" | "script">("gunicorn");
  const [script, setScript] = React.useState("main.py");
  const [user, setUser] = React.useState("mypyapp");
  const [group, setGroup] = React.useState("mypyapp");
  const [bind, setBind] = React.useState("127.0.0.1:8000");
  const [workers, setWorkers] = React.useState(3);
  const [environment, setEnvironment] = React.useState("PYTHONUNBUFFERED=1");
  const [envFile, setEnvFile] = React.useState("/etc/mypyapp/mypyapp.env");
  const [hardening, setHardening] = React.useState(true);
  const [restart, setRestart] = React.useState("on-failure");

  const exec = React.useMemo(() => {
    if (appType === "gunicorn") {
      return `${venv}/bin/gunicorn --workers ${workers} --bind ${bind} --access-logfile - --error-logfile - ${module}`;
    }
    if (appType === "uvicorn") {
      return `${venv}/bin/uvicorn ${module} --host ${bind.split(":")[0]} --port ${bind.split(":")[1] || "8000"} --workers ${workers}`;
    }
    return `${venv}/bin/python ${appDir}/${script}`;
  }, [appType, venv, workers, bind, module, appDir, script]);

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
          `ReadWritePaths=${appDir}`,
        ].join("\n")
      : "";

    return [
      "[Unit]",
      `Description=${description}`,
      "After=network-online.target",
      "Wants=network-online.target",
      "",
      "[Service]",
      "Type=simple",
      `User=${user}`,
      `Group=${group}`,
      `WorkingDirectory=${appDir}`,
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
  }, [description, user, group, appDir, envFile, environment, exec, restart, hardening]);

  return (
    <ToolLayout slug="systemd-python">
      <Card>
        <CardHeader>
          <CardTitle>Python Service</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Service name" value={name} onChange={setName} />
          <F label="Description" value={description} onChange={setDescription} />
          <F label="Application directory" value={appDir} onChange={setAppDir} />
          <F label="Virtualenv path" value={venv} onChange={setVenv} />
          <div className="space-y-2">
            <Label>Runner</Label>
            <Select value={appType} onChange={(e) => setAppType(e.target.value as any)}>
              <option value="gunicorn">gunicorn (WSGI)</option>
              <option value="uvicorn">uvicorn (ASGI)</option>
              <option value="script">plain python script</option>
            </Select>
          </div>
          {appType === "script" ? (
            <F label="Script (relative)" value={script} onChange={setScript} />
          ) : (
            <F label="Module (e.g. app:app)" value={module} onChange={setModule} />
          )}
          {appType !== "script" && (
            <>
              <F label="Bind (host:port)" value={bind} onChange={setBind} />
              <div className="space-y-2">
                <Label>Workers</Label>
                <Input
                  type="number"
                  value={workers}
                  onChange={(e) => setWorkers(Number(e.target.value) || 1)}
                />
              </div>
            </>
          )}
          <F label="User" value={user} onChange={setUser} />
          <F label="Group" value={group} onChange={setGroup} />
          <F label="EnvironmentFile" value={envFile} onChange={setEnvFile} />
          <div className="space-y-2">
            <Label>Restart</Label>
            <Select value={restart} onChange={(e) => setRestart(e.target.value)}>
              <option value="always">always</option>
              <option value="on-failure">on-failure</option>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Environment (one per line)</Label>
            <Textarea
              rows={3}
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 sm:col-span-2 cursor-pointer">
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
