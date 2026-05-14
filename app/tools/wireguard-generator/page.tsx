"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";
import {
  generatePresharedKey,
  generateWireGuardKeypair,
} from "@/lib/x25519";

interface KP {
  privateKey: string;
  publicKey: string;
}

export default function Page() {
  const [serverIp, setServerIp] = React.useState("10.10.0.1/24");
  const [serverEndpoint, setServerEndpoint] = React.useState("vpn.example.com:51820");
  const [serverPort, setServerPort] = React.useState(51820);
  const [clientIp, setClientIp] = React.useState("10.10.0.2/32");
  const [dns, setDns] = React.useState("1.1.1.1, 8.8.8.8");
  const [allowedIps, setAllowedIps] = React.useState("0.0.0.0/0, ::/0");
  const [server, setServer] = React.useState<KP | null>(null);
  const [client, setClient] = React.useState<KP | null>(null);
  const [psk, setPsk] = React.useState<string>("");

  const generate = () => {
    setServer(generateWireGuardKeypair());
    setClient(generateWireGuardKeypair());
    setPsk(generatePresharedKey());
  };

  React.useEffect(() => {
    generate();
  }, []);

  const serverConfig = React.useMemo(() => {
    if (!server || !client) return "";
    return [
      "[Interface]",
      `Address = ${serverIp}`,
      `ListenPort = ${serverPort}`,
      `PrivateKey = ${server.privateKey}`,
      "",
      "[Peer]",
      `# Client`,
      `PublicKey = ${client.publicKey}`,
      psk ? `PresharedKey = ${psk}` : "",
      `AllowedIPs = ${clientIp}`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [server, client, serverIp, serverPort, clientIp, psk]);

  const clientConfig = React.useMemo(() => {
    if (!server || !client) return "";
    return [
      "[Interface]",
      `Address = ${clientIp}`,
      `PrivateKey = ${client.privateKey}`,
      `DNS = ${dns}`,
      "",
      "[Peer]",
      `# Server`,
      `PublicKey = ${server.publicKey}`,
      psk ? `PresharedKey = ${psk}` : "",
      `Endpoint = ${serverEndpoint}`,
      `AllowedIPs = ${allowedIps}`,
      "PersistentKeepalive = 25",
    ]
      .filter(Boolean)
      .join("\n");
  }, [server, client, clientIp, dns, serverEndpoint, allowedIps, psk]);

  return (
    <ToolLayout slug="wireguard-generator">
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <Field label="Server interface address" value={serverIp} onChange={setServerIp} />
          <Field label="Server listen port" value={String(serverPort)} onChange={(v) => setServerPort(Number(v) || 0)} />
          <Field label="Server endpoint (host:port)" value={serverEndpoint} onChange={setServerEndpoint} />
          <Field label="Client address" value={clientIp} onChange={setClientIp} />
          <Field label="Client DNS" value={dns} onChange={setDns} />
          <Field label="Client AllowedIPs" value={allowedIps} onChange={setAllowedIps} />
          <div className="sm:col-span-2">
            <Button onClick={generate} variant="outline">
              Regenerate keys
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <CodeOutput title="wg0.conf (Server)" value={serverConfig} />
        <CodeOutput title="client.conf" value={clientConfig} />
      </div>
    </ToolLayout>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = React.useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
