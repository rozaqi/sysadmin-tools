"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { CodeOutput } from "@/components/code-output";

interface Rule {
  id: string;
  action: "allow" | "deny" | "reject" | "limit";
  proto: "tcp" | "udp" | "any";
  port: string;
  source: string;
  comment: string;
}
const uid = () => Math.random().toString(36).slice(2, 9);

export default function Page() {
  const [defIn, setDefIn] = React.useState<"deny" | "allow">("deny");
  const [defOut, setDefOut] = React.useState<"deny" | "allow">("allow");
  const [logging, setLogging] = React.useState<"off" | "low" | "medium" | "high">("low");
  const [enableSsh, setEnableSsh] = React.useState(true);
  const [sshPort, setSshPort] = React.useState("22");
  const [rules, setRules] = React.useState<Rule[]>([
    { id: uid(), action: "allow", proto: "tcp", port: "80", source: "", comment: "HTTP" },
    { id: uid(), action: "allow", proto: "tcp", port: "443", source: "", comment: "HTTPS" },
  ]);

  const addRule = () =>
    setRules((r) => [
      ...r,
      { id: uid(), action: "allow", proto: "tcp", port: "", source: "", comment: "" },
    ]);
  const updateRule = (id: string, patch: Partial<Rule>) =>
    setRules((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const removeRule = (id: string) => setRules((r) => r.filter((x) => x.id !== id));

  const config = React.useMemo(() => {
    const out: string[] = [];
    out.push("#!/usr/bin/env bash");
    out.push("set -e");
    out.push("");
    out.push("ufw --force reset");
    out.push(`ufw default ${defIn} incoming`);
    out.push(`ufw default ${defOut} outgoing`);
    out.push(`ufw logging ${logging}`);
    out.push("");
    if (enableSsh) {
      out.push(`ufw limit ${sshPort}/tcp comment 'SSH'`);
    }
    rules.forEach((r) => {
      const parts: string[] = [`ufw ${r.action}`];
      if (r.source) parts.push(`from ${r.source}`);
      parts.push("to any");
      if (r.port) {
        parts.push(`port ${r.port}`);
      }
      if (r.proto !== "any") parts.push(`proto ${r.proto}`);
      if (r.comment) parts.push(`comment '${r.comment}'`);
      out.push(parts.join(" "));
    });
    out.push("");
    out.push("ufw --force enable");
    out.push("ufw status verbose");
    return out.join("\n");
  }, [defIn, defOut, logging, enableSsh, sshPort, rules]);

  return (
    <ToolLayout slug="ufw-generator">
      <Card>
        <CardHeader>
          <CardTitle>Defaults</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Incoming</Label>
            <Select value={defIn} onChange={(e) => setDefIn(e.target.value as any)}>
              <option value="deny">deny</option>
              <option value="allow">allow</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Outgoing</Label>
            <Select value={defOut} onChange={(e) => setDefOut(e.target.value as any)}>
              <option value="allow">allow</option>
              <option value="deny">deny</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Logging</Label>
            <Select value={logging} onChange={(e) => setLogging(e.target.value as any)}>
              <option value="off">off</option>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>SSH</Label>
            <Select
              value={enableSsh ? "yes" : "no"}
              onChange={(e) => setEnableSsh(e.target.value === "yes")}
            >
              <option value="yes">Limit</option>
              <option value="no">Skip</option>
            </Select>
          </div>
          {enableSsh && (
            <div className="space-y-2">
              <Label>SSH port</Label>
              <Input value={sshPort} onChange={(e) => setSshPort(e.target.value)} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Rules
            <Button size="sm" variant="outline" onClick={addRule}>
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rules.map((r) => (
            <div key={r.id} className="grid sm:grid-cols-12 gap-2 items-end border rounded-lg p-3">
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Action</Label>
                <Select value={r.action} onChange={(e) => updateRule(r.id, { action: e.target.value as any })}>
                  <option value="allow">allow</option>
                  <option value="deny">deny</option>
                  <option value="reject">reject</option>
                  <option value="limit">limit</option>
                </Select>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Proto</Label>
                <Select value={r.proto} onChange={(e) => updateRule(r.id, { proto: e.target.value as any })}>
                  <option value="tcp">tcp</option>
                  <option value="udp">udp</option>
                  <option value="any">any</option>
                </Select>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Port</Label>
                <Input value={r.port} onChange={(e) => updateRule(r.id, { port: e.target.value })} />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Source</Label>
                <Input
                  placeholder="any"
                  value={r.source}
                  onChange={(e) => updateRule(r.id, { source: e.target.value })}
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label className="text-xs">Comment</Label>
                <Input value={r.comment} onChange={(e) => updateRule(r.id, { comment: e.target.value })} />
              </div>
              <div className="sm:col-span-1">
                <Button variant="ghost" size="icon" onClick={() => removeRule(r.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <CodeOutput title="ufw.sh" value={config} />
    </ToolLayout>
  );
}
