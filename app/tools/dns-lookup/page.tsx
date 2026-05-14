"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { CodeOutput } from "@/components/code-output";
import { Loader2 } from "lucide-react";

const TYPES = ["A", "AAAA", "CNAME", "MX", "NS", "TXT", "SOA", "SRV", "CAA"];

export default function Page() {
  const [host, setHost] = React.useState("");
  const [type, setType] = React.useState("A");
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
        `/api/dns?host=${encodeURIComponent(host.trim())}&type=${type}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "DNS query failed");
      setResult(JSON.stringify(data.records, null, 2));
    } catch (e: any) {
      setError(e?.message || "DNS query failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout slug="dns-lookup">
      <Card>
        <CardHeader>
          <CardTitle>DNS Query</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-[1fr_140px] gap-3">
            <div className="space-y-2">
              <Label htmlFor="host">Hostname</Label>
              <Input
                id="host"
                placeholder="example.com"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && run()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select id="type" value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Lookup
          </Button>
        </CardContent>
      </Card>

      <CodeOutput title="DNS Records" value={result} />
    </ToolLayout>
  );
}
