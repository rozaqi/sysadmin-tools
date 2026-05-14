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
  const [domain, setDomain] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setError(null);
    setData(null);
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain.trim())) {
      setError("Enter a valid domain.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/mail-checker?domain=${encodeURIComponent(domain.trim())}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Check failed");
      setData(json);
    } catch (e: any) {
      setError(e?.message || "Check failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout slug="mail-checker">
      <Card>
        <CardHeader>
          <CardTitle>Mail Server Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="domain">Domain</Label>
            <Input
              id="domain"
              placeholder="example.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Check
          </Button>
        </CardContent>
      </Card>

      {data && (
        <div className="grid gap-4 md:grid-cols-2">
          <CodeOutput
            title="MX Records"
            value={JSON.stringify(data.mx, null, 2)}
          />
          <CodeOutput
            title="SPF"
            value={data.spf || "(no SPF record found)"}
          />
          <CodeOutput
            title="DMARC"
            value={data.dmarc || "(no DMARC record found)"}
          />
          <CodeOutput
            title="All TXT"
            value={(data.txt || []).join("\n")}
          />
        </div>
      )}
    </ToolLayout>
  );
}
