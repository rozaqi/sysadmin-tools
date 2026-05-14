"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";
import { RefreshCcw } from "lucide-react";

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?/";

function randomFromAlphabet(alphabet: string, length: number) {
  const chars = new Uint32Array(length);
  crypto.getRandomValues(chars);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[chars[i] % alphabet.length];
  }
  return out;
}

export default function Page() {
  const [length, setLength] = React.useState(20);
  const [count, setCount] = React.useState(1);
  const [upper, setUpper] = React.useState(true);
  const [lower, setLower] = React.useState(true);
  const [digits, setDigits] = React.useState(true);
  const [symbols, setSymbols] = React.useState(true);
  const [results, setResults] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const generate = () => {
    setError(null);
    let alphabet = "";
    if (upper) alphabet += UPPER;
    if (lower) alphabet += LOWER;
    if (digits) alphabet += DIGITS;
    if (symbols) alphabet += SYMBOLS;
    if (!alphabet) {
      setError("Select at least one character set.");
      setResults([]);
      return;
    }
    if (length < 4 || length > 256) {
      setError("Length must be between 4 and 256.");
      setResults([]);
      return;
    }
    const n = Math.min(Math.max(count, 1), 50);
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      out.push(randomFromAlphabet(alphabet, length));
    }
    setResults(out);
  };

  React.useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ToolLayout slug="password-generator">
      <Card>
        <CardHeader>
          <CardTitle>Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="length">Length</Label>
              <Input
                id="length"
                type="number"
                min={4}
                max={256}
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value || "0", 10))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="count">Quantity</Label>
              <Input
                id="count"
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value || "0", 10))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={upper} onChange={(e) => setUpper(e.target.checked)} />
              <span className="text-sm">Uppercase</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={lower} onChange={(e) => setLower(e.target.checked)} />
              <span className="text-sm">Lowercase</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={digits} onChange={(e) => setDigits(e.target.checked)} />
              <span className="text-sm">Digits</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
              <span className="text-sm">Symbols</span>
            </label>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button onClick={generate}>
            <RefreshCcw className="h-4 w-4" /> Generate
          </Button>
        </CardContent>
      </Card>

      <CodeOutput
        title="Generated Passwords"
        value={results.join("\n")}
        emptyText="Click Generate to create passwords"
      />
    </ToolLayout>
  );
}
