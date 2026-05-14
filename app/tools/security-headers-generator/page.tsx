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
  const [server, setServer] = React.useState<"nginx" | "apache">("nginx");
  const [hsts, setHsts] = React.useState(true);
  const [hstsAge, setHstsAge] = React.useState("63072000");
  const [hstsSubdomains, setHstsSubdomains] = React.useState(true);
  const [hstsPreload, setHstsPreload] = React.useState(true);
  const [csp, setCsp] = React.useState("default-src 'self'");
  const [referrer, setReferrer] = React.useState("strict-origin-when-cross-origin");
  const [permissions, setPermissions] = React.useState("geolocation=(), microphone=(), camera=()");
  const [frame, setFrame] = React.useState("DENY");

  const headers = React.useMemo(() => {
    const list: { name: string; value: string }[] = [];
    if (hsts) {
      let v = `max-age=${hstsAge}`;
      if (hstsSubdomains) v += "; includeSubDomains";
      if (hstsPreload) v += "; preload";
      list.push({ name: "Strict-Transport-Security", value: v });
    }
    list.push({ name: "X-Content-Type-Options", value: "nosniff" });
    list.push({ name: "X-Frame-Options", value: frame });
    list.push({ name: "Referrer-Policy", value: referrer });
    list.push({ name: "Permissions-Policy", value: permissions });
    list.push({ name: "Content-Security-Policy", value: csp });
    list.push({
      name: "Cross-Origin-Opener-Policy",
      value: "same-origin",
    });
    list.push({
      name: "Cross-Origin-Resource-Policy",
      value: "same-origin",
    });
    return list;
  }, [hsts, hstsAge, hstsSubdomains, hstsPreload, csp, referrer, permissions, frame]);

  const output = React.useMemo(() => {
    if (server === "nginx") {
      return headers
        .map((h) => `add_header ${h.name} "${h.value}" always;`)
        .join("\n");
    }
    return headers
      .map((h) => `Header always set ${h.name} "${h.value}"`)
      .join("\n");
  }, [server, headers]);

  return (
    <ToolLayout slug="security-headers-generator">
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Server</Label>
            <Select value={server} onChange={(e) => setServer(e.target.value as any)}>
              <option value="nginx">Nginx</option>
              <option value="apache">Apache</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>X-Frame-Options</Label>
            <Select value={frame} onChange={(e) => setFrame(e.target.value)}>
              <option value="DENY">DENY</option>
              <option value="SAMEORIGIN">SAMEORIGIN</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Content-Security-Policy</Label>
            <Input value={csp} onChange={(e) => setCsp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Referrer-Policy</Label>
            <Input value={referrer} onChange={(e) => setReferrer(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Permissions-Policy</Label>
            <Input value={permissions} onChange={(e) => setPermissions(e.target.value)} />
          </div>
          <div className="sm:col-span-2 border rounded-lg p-4 space-y-3">
            <label className="flex items-center gap-2">
              <Checkbox checked={hsts} onChange={(e) => setHsts(e.target.checked)} />
              <span>HSTS (Strict-Transport-Security)</span>
            </label>
            {hsts && (
              <div className="grid sm:grid-cols-3 gap-3 pl-6">
                <div className="space-y-2">
                  <Label>max-age</Label>
                  <Input
                    value={hstsAge}
                    onChange={(e) => setHstsAge(e.target.value)}
                  />
                </div>
                <label className="flex items-center gap-2 mt-7">
                  <Checkbox
                    checked={hstsSubdomains}
                    onChange={(e) => setHstsSubdomains(e.target.checked)}
                  />
                  includeSubDomains
                </label>
                <label className="flex items-center gap-2 mt-7">
                  <Checkbox
                    checked={hstsPreload}
                    onChange={(e) => setHstsPreload(e.target.checked)}
                  />
                  preload
                </label>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <CodeOutput
        title={server === "nginx" ? "nginx config" : "apache config"}
        value={output}
      />
    </ToolLayout>
  );
}
