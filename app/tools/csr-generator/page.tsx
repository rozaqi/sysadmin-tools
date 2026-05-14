"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [cn, setCn] = React.useState("example.com");
  const [country, setCountry] = React.useState("US");
  const [state, setState] = React.useState("California");
  const [city, setCity] = React.useState("San Francisco");
  const [org, setOrg] = React.useState("Example Inc");
  const [ou, setOu] = React.useState("IT");
  const [email, setEmail] = React.useState("admin@example.com");
  const [keyType, setKeyType] = React.useState("rsa");
  const [bits, setBits] = React.useState("2048");
  const [curve, setCurve] = React.useState("prime256v1");
  const [san, setSan] = React.useState("example.com\nwww.example.com");
  const [error, setError] = React.useState<string | null>(null);

  const command = React.useMemo(() => {
    setError(null);
    if (!cn.trim()) {
      setError("Common Name is required.");
      return "";
    }
    const subj = `/C=${country}/ST=${state}/L=${city}/O=${org}/OU=${ou}/CN=${cn}/emailAddress=${email}`;
    const sanList = san
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const keyAlgo =
      keyType === "rsa"
        ? `rsa:${bits}`
        : `ec -pkeyopt ec_paramgen_curve:${curve}`;

    const sanFlag =
      sanList.length > 0
        ? ` -addext "subjectAltName=${sanList.map((s) => `DNS:${s}`).join(",")}"`
        : "";

    return [
      `# Generate private key + CSR in one command`,
      `openssl req -new -newkey ${keyAlgo} -nodes \\`,
      `  -keyout ${cn}.key \\`,
      `  -out ${cn}.csr \\`,
      `  -subj "${subj}"${sanFlag}`,
    ].join("\n");
  }, [cn, country, state, city, org, ou, email, keyType, bits, curve, san]);

  return (
    <ToolLayout slug="csr-generator">
      <Card>
        <CardHeader>
          <CardTitle>Subject</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="Common Name (CN)" value={cn} onChange={setCn} />
          <F label="Country (C)" value={country} onChange={setCountry} />
          <F label="State (ST)" value={state} onChange={setState} />
          <F label="City (L)" value={city} onChange={setCity} />
          <F label="Organization (O)" value={org} onChange={setOrg} />
          <F label="Organization Unit (OU)" value={ou} onChange={setOu} />
          <F label="Email" value={email} onChange={setEmail} />
          <div className="space-y-2">
            <Label>Key type</Label>
            <Select value={keyType} onChange={(e) => setKeyType(e.target.value)}>
              <option value="rsa">RSA</option>
              <option value="ec">EC (ECDSA)</option>
            </Select>
          </div>
          {keyType === "rsa" ? (
            <div className="space-y-2">
              <Label>RSA bits</Label>
              <Select value={bits} onChange={(e) => setBits(e.target.value)}>
                <option value="2048">2048</option>
                <option value="3072">3072</option>
                <option value="4096">4096</option>
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>EC curve</Label>
              <Select value={curve} onChange={(e) => setCurve(e.target.value)}>
                <option value="prime256v1">prime256v1 (P-256)</option>
                <option value="secp384r1">secp384r1 (P-384)</option>
                <option value="secp521r1">secp521r1 (P-521)</option>
              </Select>
            </div>
          )}
          <div className="sm:col-span-2 space-y-2">
            <Label>Subject Alternative Names (one per line)</Label>
            <Textarea
              rows={3}
              value={san}
              onChange={(e) => setSan(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <CodeOutput title="OpenSSL command" value={command} />
    </ToolLayout>
  );
}

function F({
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
