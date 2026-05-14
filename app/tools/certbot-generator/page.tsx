"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [domains, setDomains] = React.useState("example.com\nwww.example.com");
  const [email, setEmail] = React.useState("admin@example.com");
  const [plugin, setPlugin] = React.useState("nginx");
  const [staging, setStaging] = React.useState(false);
  const [agree, setAgree] = React.useState(true);
  const [redirect, setRedirect] = React.useState(true);

  const command = React.useMemo(() => {
    const list = domains
      .split(/[\n,]/)
      .map((d) => d.trim())
      .filter(Boolean);
    if (!list.length || !email) return "";
    const parts = ["sudo certbot"];
    if (plugin === "webroot") {
      parts.push("certonly --webroot -w /var/www/html");
    } else if (plugin === "standalone") {
      parts.push("certonly --standalone");
    } else if (plugin === "manual-dns") {
      parts.push("certonly --manual --preferred-challenges dns");
    } else {
      parts.push(`--${plugin}`);
    }
    list.forEach((d) => parts.push(`-d ${d}`));
    parts.push(`-m ${email}`);
    if (agree) parts.push("--agree-tos");
    parts.push("--non-interactive");
    if (redirect && (plugin === "nginx" || plugin === "apache")) {
      parts.push("--redirect");
    }
    if (staging) parts.push("--staging");
    return parts.join(" \\\n  ");
  }, [domains, email, plugin, staging, agree, redirect]);

  return (
    <ToolLayout slug="certbot-generator">
      <Card>
        <CardHeader>
          <CardTitle>Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d">Domains (one per line)</Label>
              <Textarea
                id="d"
                rows={3}
                value={domains}
                onChange={(e) => setDomains(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Admin email</Label>
              <Input
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Plugin</Label>
              <Select value={plugin} onChange={(e) => setPlugin(e.target.value)}>
                <option value="nginx">nginx</option>
                <option value="apache">apache</option>
                <option value="webroot">webroot</option>
                <option value="standalone">standalone</option>
                <option value="manual-dns">manual DNS-01</option>
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} /> Agree to TOS
            </label>
            <label className="flex items-center gap-2">
              <Checkbox checked={redirect} onChange={(e) => setRedirect(e.target.checked)} /> Force HTTPS redirect
            </label>
            <label className="flex items-center gap-2">
              <Checkbox checked={staging} onChange={(e) => setStaging(e.target.checked)} /> Use staging
            </label>
          </div>
        </CardContent>
      </Card>

      <CodeOutput title="Certbot command" value={command} />
    </ToolLayout>
  );
}
