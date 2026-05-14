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
  type: "service" | "port" | "rich-source";
  service: string;
  port: string;
  proto: "tcp" | "udp";
  source: string;
  action: "accept" | "drop" | "reject";
}
const uid = () => Math.random().toString(36).slice(2, 9);

const SERVICES = ["http", "https", "ssh", "ftp", "smtp", "dns", "mysql", "postgresql", "ntp"];

export default function Page() {
  const [zone, setZone] = React.useState("public");
  const [iface, setIface] = React.useState("eth0");
  const [rules, setRules] = React.useState<Rule[]>([
    { id: uid(), type: "service", service: "ssh", port: "", proto: "tcp", source: "", action: "accept" },
    { id: uid(), type: "service", service: "http", port: "", proto: "tcp", source: "", action: "accept" },
    { id: uid(), type: "service", service: "https", port: "", proto: "tcp", source: "", action: "accept" },
  ]);

  const addRule = () =>
    setRules((r) => [
      ...r,
      { id: uid(), type: "port", service: "http", port: "", proto: "tcp", source: "", action: "accept" },
    ]);
  const updateRule = (id: string, patch: Partial<Rule>) =>
    setRules((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const removeRule = (id: string) => setRules((r) => r.filter((x) => x.id !== id));

  const config = React.useMemo(() => {
    const out: string[] = [];
    out.push("#!/usr/bin/env bash");
    out.push("set -e");
    out.push("");
    out.push(`ZONE=${zone}`);
    out.push(`IFACE=${iface}`);
    out.push("");
    out.push("firewall-cmd --permanent --zone=$ZONE --change-interface=$IFACE || true");
    out.push("");
    rules.forEach((r) => {
      if (r.type === "service") {
        out.push(`firewall-cmd --permanent --zone=$ZONE --add-service=${r.service}`);
      } else if (r.type === "port") {
        out.push(`firewall-cmd --permanent --zone=$ZONE --add-port=${r.port}/${r.proto}`);
      } else {
        const portClause = r.port ? ` port port=${r.port} protocol=${r.proto}` : "";
        out.push(
          `firewall-cmd --permanent --zone=$ZONE --add-rich-rule='rule family="ipv4" source address="${r.source}"${portClause} ${r.action}'`
        );
      }
    });
    out.push("");
    out.push("firewall-cmd --reload");
    out.push("firewall-cmd --zone=$ZONE --list-all");
    return out.join("\n");
  }, [zone, iface, rules]);

  return (
    <ToolLayout slug="firewalld-generator">
      <Card>
        <CardHeader>
          <CardTitle>Zone</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Zone</Label>
            <Input value={zone} onChange={(e) => setZone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Interface</Label>
            <Input value={iface} onChange={(e) => setIface(e.target.value)} />
          </div>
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
                <Label className="text-xs">Type</Label>
                <Select value={r.type} onChange={(e) => updateRule(r.id, { type: e.target.value as any })}>
                  <option value="service">Service</option>
                  <option value="port">Port</option>
                  <option value="rich-source">Rich (source)</option>
                </Select>
              </div>
              {r.type === "service" && (
                <div className="sm:col-span-3 space-y-1">
                  <Label className="text-xs">Service</Label>
                  <Select value={r.service} onChange={(e) => updateRule(r.id, { service: e.target.value })}>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                </div>
              )}
              {r.type !== "service" && (
                <>
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Port</Label>
                    <Input value={r.port} onChange={(e) => updateRule(r.id, { port: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Proto</Label>
                    <Select value={r.proto} onChange={(e) => updateRule(r.id, { proto: e.target.value as any })}>
                      <option value="tcp">tcp</option>
                      <option value="udp">udp</option>
                    </Select>
                  </div>
                </>
              )}
              {r.type === "rich-source" && (
                <>
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Source</Label>
                    <Input value={r.source} onChange={(e) => updateRule(r.id, { source: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Action</Label>
                    <Select value={r.action} onChange={(e) => updateRule(r.id, { action: e.target.value as any })}>
                      <option value="accept">accept</option>
                      <option value="drop">drop</option>
                      <option value="reject">reject</option>
                    </Select>
                  </div>
                </>
              )}
              <div className="sm:col-span-1 ml-auto">
                <Button variant="ghost" size="icon" onClick={() => removeRule(r.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <CodeOutput title="firewalld.sh" value={config} />
    </ToolLayout>
  );
}
