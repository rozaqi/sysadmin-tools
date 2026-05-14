"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";

function toBase64(bytes: Uint8Array) {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
function fromBase64(b64: string) {
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function deriveKey(password: string, salt: Uint8Array) {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 200000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export default function Page() {
  const [mode, setMode] = React.useState<"encrypt" | "decrypt">("encrypt");
  const [password, setPassword] = React.useState("");
  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setError(null);
    setOutput("");
    if (!password) {
      setError("Password is required.");
      return;
    }
    if (!input) {
      setError("Input is required.");
      return;
    }
    try {
      if (mode === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);
        const enc = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv },
          key,
          new TextEncoder().encode(input)
        );
        const buf = new Uint8Array(salt.length + iv.length + enc.byteLength);
        buf.set(salt, 0);
        buf.set(iv, salt.length);
        buf.set(new Uint8Array(enc), salt.length + iv.length);
        setOutput(toBase64(buf));
      } else {
        const buf = fromBase64(input.trim());
        if (buf.length < 28) throw new Error("Invalid ciphertext.");
        const salt = buf.slice(0, 16);
        const iv = buf.slice(16, 28);
        const data = buf.slice(28);
        const key = await deriveKey(password, salt);
        const dec = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv },
          key,
          data
        );
        setOutput(new TextDecoder().decode(dec));
      }
    } catch (e: any) {
      setError(e?.message || "Operation failed. Wrong password or invalid data.");
    }
  };

  return (
    <ToolLayout slug="aes-encrypt">
      <Card>
        <CardHeader>
          <CardTitle>AES-256-GCM</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={mode === "encrypt" ? "default" : "outline"}
              onClick={() => setMode("encrypt")}
            >
              Encrypt
            </Button>
            <Button
              variant={mode === "decrypt" ? "default" : "outline"}
              onClick={() => setMode("decrypt")}
            >
              Decrypt
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter strong password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="input">
              {mode === "encrypt" ? "Plain text" : "Ciphertext (base64)"}
            </Label>
            <Textarea
              id="input"
              rows={6}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run}>
            {mode === "encrypt" ? "Encrypt" : "Decrypt"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Uses PBKDF2-SHA256 (200k iters) + AES-256-GCM. Output is salt(16) ||
            iv(12) || ciphertext, encoded as base64.
          </p>
        </CardContent>
      </Card>

      <CodeOutput title="Output" value={output} />
    </ToolLayout>
  );
}
