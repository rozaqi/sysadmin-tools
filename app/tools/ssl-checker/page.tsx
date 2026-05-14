"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";
import { Loader2 } from "lucide-react";

export default function Page() {
  const [host, setHost] = React.useState("");
  const [port, setPort] = React.useState(443);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setError(null);
    setResult("");
    if (!host.trim()) {
      setError("Hostname is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/ssl?host=${encodeURIComponent(host.trim())}&port=${port}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "SSL check failed");
      setResult(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setError(e?.message || "SSL check failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout slug="ssl-checker">
      <Card>
        <CardHeader>
          <CardTitle>SSL/TLS Certificate</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-[1fr_120px] gap-3">
            <div className="space-y-2">
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                placeholder="example.com"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && run()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                value={port}
                onChange={(e) => setPort(parseInt(e.target.value || "443", 10))}
              />
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Check Certificate
          </Button>
        </CardContent>
      </Card>

      <CodeOutput title="Certificate Details" value={result} />
    </ToolLayout>
  );
}
