"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

type Mode = "static" | "proxy" | "php";

export default function Page() {
  const [serverName, setServerName] = React.useState("example.com www.example.com");
  const [root, setRoot] = React.useState("/var/www/example.com/public");
  const [mode, setMode] = React.useState<Mode>("static");
  const [proxyTarget, setProxyTarget] = React.useState("http://127.0.0.1:3000");
  const [phpSocket, setPhpSocket] = React.useState("/var/run/php/php8.3-fpm.sock");
  const [enableSsl, setEnableSsl] = React.useState(true);
  const [redirectHttp, setRedirectHttp] = React.useState(true);
  const [http2, setHttp2] = React.useState(true);
  const [clientMaxBodySize, setClientMaxBodySize] = React.useState("32m");

  const config = React.useMemo(() => {
    const primary = serverName.split(/\s+/).filter(Boolean)[0] || "site";
    const lines: string[] = [];

    if (enableSsl && redirectHttp) {
      lines.push(
        `server {`,
        `    listen 80;`,
        `    listen [::]:80;`,
        `    server_name ${serverName};`,
        `    return 301 https://$host$request_uri;`,
        `}`,
        ``
      );
    }

    const httpsListen = enableSsl ? "443 ssl" + (http2 ? " http2" : "") : "80";
    const v6Listen = enableSsl ? "[::]:443 ssl" + (http2 ? " http2" : "") : "[::]:80";

    lines.push(
      `server {`,
      `    listen ${httpsListen};`,
      `    listen ${v6Listen};`,
      `    server_name ${serverName};`,
      ``,
      `    root ${root};`,
      `    index index.html index.htm${mode === "php" ? " index.php" : ""};`,
      `    client_max_body_size ${clientMaxBodySize};`,
      ``,
      `    access_log /var/log/nginx/${primary}_access.log;`,
      `    error_log  /var/log/nginx/${primary}_error.log;`,
      ``
    );

    if (enableSsl) {
      lines.push(
        `    ssl_certificate     /etc/letsencrypt/live/${primary}/fullchain.pem;`,
        `    ssl_certificate_key /etc/letsencrypt/live/${primary}/privkey.pem;`,
        `    ssl_protocols TLSv1.2 TLSv1.3;`,
        `    ssl_prefer_server_ciphers on;`,
        `    ssl_session_cache shared:SSL:10m;`,
        `    ssl_session_timeout 1d;`,
        `    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;`,
        ``
      );
    }

    if (mode === "static") {
      lines.push(
        `    location / {`,
        `        try_files $uri $uri/ =404;`,
        `    }`,
        ``,
        `    location ~* \\.(?:jpg|jpeg|gif|png|webp|svg|ico|css|js|woff2?)$ {`,
        `        expires 30d;`,
        `        access_log off;`,
        `        add_header Cache-Control "public";`,
        `    }`
      );
    } else if (mode === "proxy") {
      lines.push(
        `    location / {`,
        `        proxy_pass ${proxyTarget};`,
        `        proxy_http_version 1.1;`,
        `        proxy_set_header Host $host;`,
        `        proxy_set_header X-Real-IP $remote_addr;`,
        `        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`,
        `        proxy_set_header X-Forwarded-Proto $scheme;`,
        `        proxy_set_header Upgrade $http_upgrade;`,
        `        proxy_set_header Connection "upgrade";`,
        `        proxy_read_timeout 60s;`,
        `    }`
      );
    } else {
      lines.push(
        `    location / {`,
        `        try_files $uri $uri/ /index.php?$query_string;`,
        `    }`,
        ``,
        `    location ~ \\.php$ {`,
        `        include snippets/fastcgi-php.conf;`,
        `        fastcgi_pass unix:${phpSocket};`,
        `    }`,
        ``,
        `    location ~ /\\.ht {`,
        `        deny all;`,
        `    }`
      );
    }

    lines.push(`}`);
    return lines.join("\n");
  }, [serverName, root, mode, proxyTarget, phpSocket, enableSsl, redirectHttp, http2, clientMaxBodySize]);

  return (
    <ToolLayout slug="nginx-server-block">
      <Card>
        <CardHeader>
          <CardTitle>Server Block</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="server_name" value={serverName} onChange={setServerName} />
          <F label="root" value={root} onChange={setRoot} />
          <div className="space-y-2">
            <Label>Mode</Label>
            <Select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="static">Static files</option>
              <option value="proxy">Reverse proxy</option>
              <option value="php">PHP-FPM</option>
            </Select>
          </div>
          <F label="client_max_body_size" value={clientMaxBodySize} onChange={setClientMaxBodySize} />
          {mode === "proxy" && (
            <F label="Proxy target" value={proxyTarget} onChange={setProxyTarget} />
          )}
          {mode === "php" && (
            <F label="PHP-FPM socket" value={phpSocket} onChange={setPhpSocket} />
          )}
          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Toggle label="Enable SSL" checked={enableSsl} onChange={setEnableSsl} />
            <Toggle label="HTTP/2" checked={http2} onChange={setHttp2} />
            <Toggle label="Redirect HTTP→HTTPS" checked={redirectHttp} onChange={setRedirectHttp} />
          </div>
        </CardContent>
      </Card>

      <CodeOutput
        title={`/etc/nginx/sites-available/${(serverName.split(/\s+/)[0] || "site").trim()}.conf`}
        value={config}
      />
    </ToolLayout>
  );
}

function F({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = React.useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="text-sm">{label}</span>
    </label>
  );
}
