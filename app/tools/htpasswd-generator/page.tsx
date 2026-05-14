"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { CodeOutput } from "@/components/code-output";
import { apr1 } from "@/lib/apr1";

async function sha1Base64(input: string) {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
  let bin = "";
  new Uint8Array(buf).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

export default function Page() {
  const [user, setUser] = React.useState("admin");
  const [password, setPassword] = React.useState("");
  const [algo, setAlgo] = React.useState<"apr1" | "sha1">("apr1");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const generate = async () => {
    setError(null);
    if (!user.trim()) {
      setError("Username is required.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    if (algo === "apr1") {
      setOutput(`${user}:${apr1(password)}`);
    } else {
      const h = await sha1Base64(password);
      setOutput(`${user}:{SHA}${h}`);
    }
  };

  return (
    <ToolLayout slug="htpasswd-generator">
      <Card>
        <CardHeader>
          <CardTitle>HTPasswd Entry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="user">Username</Label>
              <Input id="user" value={user} onChange={(e) => setUser(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pwd">Password</Label>
              <Input
                id="pwd"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Algorithm</Label>
              <Select value={algo} onChange={(e) => setAlgo(e.target.value as any)}>
                <option value="apr1">APR1 (MD5) — htpasswd default</option>
                <option value="sha1">SHA-1 — htpasswd -s</option>
              </Select>
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={generate}>Generate</Button>
        </CardContent>
      </Card>

      <CodeOutput title=".htpasswd entry" value={output} />
    </ToolLayout>
  );
}
