"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";
import { Loader2, RefreshCcw } from "lucide-react";

export default function Page() {
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/my-ip", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setData(json);
    } catch (e: any) {
      setError(e?.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    run();
  }, []);

  return (
    <ToolLayout slug="what-is-my-ip">
      <Card>
        <CardHeader>
          <CardTitle>Your IP</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="flex items-center text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin mr-2" /> Detecting...
            </div>
          ) : (
            <div className="text-3xl font-mono break-all">
              {data?.ip || "Unable to detect"}
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run} variant="outline">
            <RefreshCcw className="h-4 w-4" /> Refresh
          </Button>
        </CardContent>
      </Card>

      <CodeOutput
        title="Details"
        value={data ? JSON.stringify(data, null, 2) : ""}
      />
    </ToolLayout>
  );
}
