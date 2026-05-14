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
  action: "ACCEPT" | "DROP" | "REJECT";
  proto: "tcp" | "udp" | "icmp" | "all";
  port: string;
  source: string;
  comment: string;
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function Page() {
  const [defaultIn, setDefaultIn] = React.useState<"DROP" | "ACCEPT">("DROP");
  const [allowSsh, setAllowSsh] = React.useState(true);
  const [sshPort, setSshPort] = React.useState("22");
  const [rules, setRules] = React.useState<Rule[]>([
    { id: uid(), action: "ACCEPT", proto: "tcp", port: "80", source: "", comment: "HTTP" },
    { id: uid(), action: "ACCEPT", proto: "tcp", port: "443", source: "", comment: "HTTPS" },
  ]);

  const addRule = () =>
    setRules((r) => [
      ...r,
      { id: uid(), action: "ACCEPT", proto: "tcp", port: "", source: "", comment: "" },
    ]);
  const removeRule = (id: string) =>
    setRules((r) => r.filter((x) => x.id !== id));
  const updateRule = (id: string, patch: Partial<Rule>) =>
    setRules((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const config = React.useMemo(() => {
    const out: string[] = [];
    out.push("#!/usr/bin/env bash");
    out.push("set -e");
    out.push("");
    out.push("# Flush existing rules");
    out.push("iptables -F");
    out.push("iptables -X");
    out.push("iptables -t nat -F");
    out.push("iptables -t nat -X");
    out.push("");
    out.push("# Default policies");
    out.push(`iptables -P INPUT ${defaultIn}`);
    out.push("iptables -P FORWARD DROP");
    out.push("iptables -P OUTPUT ACCEPT");
    out.push("");
    out.push("# Loopback and established");
    out.push("iptables -A INPUT -i lo -j ACCEPT");
    out.push("iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT");
    out.push("");
    if (allowSsh) {
      out.push(`# SSH (rate-limited)`);
      out.push(`iptables -A INPUT -p tcp --dport ${sshPort} -m conntrack --ctstate NEW -m recent --set --name SSH`);
      out.push(`iptables -A INPUT -p tcp --dport ${sshPort} -m conntrack --ctstate NEW -m recent --update --seconds 60 --hitcount 5 --name SSH -j DROP`);
      out.push(`iptables -A INPUT -p tcp --dport ${sshPort} -j ACCEPT`);
      out.push("");
    }
    rules.forEach((r) => {
      const parts: string[] = ["iptables -A INPUT"];
      if (r.proto !== "all") parts.push(`-p ${r.proto}`);
      if (r.port && r.proto !== "icmp" && r.proto !== "all") parts.push(`--dport ${r.port}`);
      if (r.source) parts.push(`-s ${r.source}`);
      parts.push(`-j ${r.action}`);
      if (r.comment) parts.push(`-m comment --comment "${r.comment}"`);
      out.push(parts.join(" "));
    });
    out.push("");
    out.push("# Drop invalid packets");
    out.push("iptables -A INPUT -m conntrack --ctstate INVALID -j DROP");
    out.push("");
    out.push("# Persist (Debian/Ubuntu: netfilter-persistent)");
    out.push("# iptables-save > /etc/iptables/rules.v4");
    return out.join("\n");
  }, [defaultIn, allowSsh, sshPort, rules]);

  return (
    <ToolLayout slug="iptables-generator">
      <Card>
        <CardHeader>
          <CardTitle>Defaults</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Default INPUT policy</Label>
            <Select value={defaultIn} onChange={(e) => setDefaultIn(e.target.value as any)}>
              <option value="DROP">DROP</option>
              <option value="ACCEPT">ACCEPT</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>SSH</Label>
            <Select
              value={allowSsh ? "yes" : "no"}
              onChange={(e) => setAllowSsh(e.target.value === "yes")}
            >
              <option value="yes">Allow with rate-limit</option>
              <option value="no">Skip</option>
            </Select>
          </div>
          {allowSsh && (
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
          {rules.length === 0 && (
            <p className="text-sm text-muted-foreground">No additional rules.</p>
          )}
          {rules.map((r) => (
            <div key={r.id} className="grid sm:grid-cols-12 gap-2 items-end border rounded-lg p-3">
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Action</Label>
                <Select value={r.action} onChange={(e) => updateRule(r.id, { action: e.target.value as any })}>
                  <option>ACCEPT</option>
                  <option>DROP</option>
                  <option>REJECT</option>
                </Select>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Proto</Label>
                <Select value={r.proto} onChange={(e) => updateRule(r.id, { proto: e.target.value as any })}>
                  <option value="tcp">tcp</option>
                  <option value="udp">udp</option>
                  <option value="icmp">icmp</option>
                  <option value="all">all</option>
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
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeRule(r.id)}
                  aria-label="Remove rule"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <CodeOutput title="iptables.sh" value={config} />
    </ToolLayout>
  );
}
