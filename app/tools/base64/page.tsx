"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [mode, setMode] = React.useState<"encode" | "decode">("encode");
  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const run = () => {
    setError(null);
    try {
      if (mode === "encode") {
        const bytes = new TextEncoder().encode(input);
        let bin = "";
        bytes.forEach((b) => (bin += String.fromCharCode(b)));
        setOutput(btoa(bin));
      } else {
        const bin = atob(input.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setOutput(new TextDecoder().decode(bytes));
      }
    } catch (e: any) {
      setError(e?.message || "Invalid input.");
      setOutput("");
    }
  };

  return (
    <ToolLayout slug="base64">
      <Card>
        <CardHeader>
          <CardTitle>Base64 Encode / Decode</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={mode === "encode" ? "default" : "outline"}
              onClick={() => setMode("encode")}
            >
              Encode
            </Button>
            <Button
              variant={mode === "decode" ? "default" : "outline"}
              onClick={() => setMode("decode")}
            >
              Decode
            </Button>
          </div>
          <Textarea
            rows={6}
            placeholder={mode === "encode" ? "Plain text..." : "Base64 string..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run}>Convert</Button>
        </CardContent>
      </Card>

      <CodeOutput title="Output" value={output} />
    </ToolLayout>
  );
}
