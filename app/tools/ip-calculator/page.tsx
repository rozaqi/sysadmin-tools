"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function ipToInt(ip: string): number {
  const parts = ip.split(".");
  if (parts.length !== 4) throw new Error("Invalid IPv4 address.");
  return parts.reduce((acc, p) => {
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n > 255) {
      throw new Error("Invalid IPv4 octet.");
    }
    return (acc << 8) + n;
  }, 0) >>> 0;
}
function intToIp(n: number) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

interface Result {
  network: string;
  broadcast: string;
  netmask: string;
  wildcard: string;
  hostMin: string;
  hostMax: string;
  totalHosts: number;
  usableHosts: number;
  cidr: number;
  binary: string;
}

function calculate(ip: string, prefix: number): Result {
  const ipInt = ipToInt(ip);
  if (prefix < 0 || prefix > 32) throw new Error("Prefix must be 0-32.");
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = prefix === 32 ? 1 : 2 ** (32 - prefix);
  const usable = prefix >= 31 ? total : total - 2;
  const hostMin = prefix >= 31 ? network : network + 1;
  const hostMax = prefix >= 31 ? broadcast : broadcast - 1;
  const binary = ip
    .split(".")
    .map((p) => Number(p).toString(2).padStart(8, "0"))
    .join(".");
  return {
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    netmask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    hostMin: intToIp(hostMin),
    hostMax: intToIp(hostMax),
    totalHosts: total,
    usableHosts: Math.max(usable, 0),
    cidr: prefix,
    binary,
  };
}

export default function Page() {
  const [input, setInput] = React.useState("192.168.1.10/24");
  const [result, setResult] = React.useState<Result | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const run = () => {
    setError(null);
    try {
      const [ip, p] = input.split("/");
      if (!ip || !p) throw new Error("Format must be IP/prefix, e.g. 10.0.0.1/24");
      setResult(calculate(ip.trim(), Number(p)));
    } catch (e: any) {
      setError(e?.message || "Invalid input.");
      setResult(null);
    }
  };

  React.useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ToolLayout slug="ip-calculator">
      <Card>
        <CardHeader>
          <CardTitle>IPv4 / Subnet Calculator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="addr">IP / CIDR</Label>
            <Input
              id="addr"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="192.168.1.10/24"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={run}>Calculate</Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <Item label="Network" value={`${result.network}/${result.cidr}`} />
              <Item label="Broadcast" value={result.broadcast} />
              <Item label="Netmask" value={result.netmask} />
              <Item label="Wildcard" value={result.wildcard} />
              <Item label="Host range" value={`${result.hostMin} - ${result.hostMax}`} />
              <Item label="Total addresses" value={result.totalHosts.toLocaleString()} />
              <Item label="Usable hosts" value={result.usableHosts.toLocaleString()} />
              <Item label="Binary" value={result.binary} />
            </dl>
          </CardContent>
        </Card>
      )}
    </ToolLayout>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono text-right break-all">{value}</dd>
    </div>
  );
}
