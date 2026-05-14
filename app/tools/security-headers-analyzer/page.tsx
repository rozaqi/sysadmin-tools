"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

export default function Page() {
  const [url, setUrl] = React.useState("https://example.com");
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setError(null);
    setData(null);
    if (!/^https?:\/\//i.test(url.trim())) {
      setError("URL must start with http(s)://");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/security-headers?url=${encodeURIComponent(url.trim())}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Analyzer failed");
      setData(json);
    } catch (e: any) {
      setError(e?.message || "Analyzer failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolLayout slug="security-headers-analyzer">
      <Card>
        <CardHeader>
          <CardTitle>Target URL</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Analyze
          </Button>
        </CardContent>
      </Card>

      {data && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Score: {data.score}/100</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {data.checks.map((c: any) => (
                  <li
                    key={c.header}
                    className="flex items-start gap-3 border-b pb-2 last:border-b-0 last:pb-0"
                  >
                    {c.present ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm">{c.header}</div>
                      {c.value && (
                        <div className="font-mono text-xs text-muted-foreground break-all">
                          {c.value}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <CodeOutput
            title="Raw response headers"
            value={JSON.stringify(data.headers, null, 2)}
          />
        </>
      )}
    </ToolLayout>
  );
}
