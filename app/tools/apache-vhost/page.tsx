"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [serverName, setServerName] = React.useState("example.com");
  const [aliases, setAliases] = React.useState("www.example.com");
  const [docroot, setDocroot] = React.useState("/var/www/example.com/public");
  const [adminEmail, setAdminEmail] = React.useState("admin@example.com");
  const [enableSsl, setEnableSsl] = React.useState(true);
  const [redirectHttp, setRedirectHttp] = React.useState(true);
  const [proxy, setProxy] = React.useState(false);
  const [proxyTarget, setProxyTarget] = React.useState("http://127.0.0.1:3000");
  const [phpFpm, setPhpFpm] = React.useState(false);
  const [phpSocket, setPhpSocket] = React.useState("/var/run/php/php8.3-fpm.sock");
  const [logDir, setLogDir] = React.useState("/var/log/apache2");

  const config = React.useMemo(() => {
    const aliasLine = aliases
      .split(/[\s,]+/)
      .map((a) => a.trim())
      .filter(Boolean)
      .join(" ");
    const aliasDir = aliasLine ? `    ServerAlias ${aliasLine}\n` : "";
    const safeName = serverName.replace(/[^a-zA-Z0-9]/g, "_");

    const httpBlock =
      `<VirtualHost *:80>\n` +
      `    ServerName ${serverName}\n` +
      aliasDir +
      `    ServerAdmin ${adminEmail}\n` +
      (redirectHttp && enableSsl
        ? `    RewriteEngine On\n    RewriteRule ^ https://%{SERVER_NAME}%{REQUEST_URI} [END,NE,R=permanent]\n`
        : `    DocumentRoot ${docroot}\n` +
          (proxy
            ? proxyBlock(proxyTarget)
            : `    <Directory ${docroot}>\n        Options -Indexes +FollowSymLinks\n        AllowOverride All\n        Require all granted\n    </Directory>\n`) +
          (phpFpm
            ? `    <FilesMatch \\.php$>\n        SetHandler "proxy:unix:${phpSocket}|fcgi://localhost"\n    </FilesMatch>\n`
            : "")) +
      `    ErrorLog ${logDir}/${safeName}_error.log\n` +
      `    CustomLog ${logDir}/${safeName}_access.log combined\n` +
      `</VirtualHost>\n`;

    const httpsBlock = enableSsl
      ? `\n<VirtualHost *:443>\n` +
        `    ServerName ${serverName}\n` +
        aliasDir +
        `    ServerAdmin ${adminEmail}\n` +
        `    DocumentRoot ${docroot}\n\n` +
        `    SSLEngine on\n` +
        `    SSLCertificateFile /etc/letsencrypt/live/${serverName}/fullchain.pem\n` +
        `    SSLCertificateKeyFile /etc/letsencrypt/live/${serverName}/privkey.pem\n` +
        `    Protocols h2 http/1.1\n\n` +
        (proxy
          ? proxyBlock(proxyTarget)
          : `    <Directory ${docroot}>\n        Options -Indexes +FollowSymLinks\n        AllowOverride All\n        Require all granted\n    </Directory>\n`) +
        (phpFpm
          ? `    <FilesMatch \\.php$>\n        SetHandler "proxy:unix:${phpSocket}|fcgi://localhost"\n    </FilesMatch>\n`
          : "") +
        `    Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"\n` +
        `    ErrorLog ${logDir}/${safeName}_ssl_error.log\n` +
        `    CustomLog ${logDir}/${safeName}_ssl_access.log combined\n` +
        `</VirtualHost>\n`
      : "";

    return httpBlock + httpsBlock;
  }, [serverName, aliases, docroot, adminEmail, enableSsl, redirectHttp, proxy, proxyTarget, phpFpm, phpSocket, logDir]);

  return (
    <ToolLayout slug="apache-vhost">
      <Card>
        <CardHeader>
          <CardTitle>VirtualHost</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <F label="ServerName" value={serverName} onChange={setServerName} />
          <F label="ServerAlias" value={aliases} onChange={setAliases} />
          <F label="DocumentRoot" value={docroot} onChange={setDocroot} />
          <F label="ServerAdmin" value={adminEmail} onChange={setAdminEmail} />
          <F label="Log directory" value={logDir} onChange={setLogDir} />

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Toggle label="Enable SSL (port 443)" checked={enableSsl} onChange={setEnableSsl} />
            <Toggle label="Redirect HTTP→HTTPS" checked={redirectHttp} onChange={setRedirectHttp} />
            <Toggle label="Reverse proxy" checked={proxy} onChange={setProxy} />
            <Toggle label="PHP-FPM" checked={phpFpm} onChange={setPhpFpm} />
          </div>

          {proxy && (
            <F label="Proxy target" value={proxyTarget} onChange={setProxyTarget} />
          )}
          {phpFpm && (
            <F label="PHP-FPM socket" value={phpSocket} onChange={setPhpSocket} />
          )}
        </CardContent>
      </Card>

      <CodeOutput title={`/etc/apache2/sites-available/${serverName}.conf`} value={config} />
    </ToolLayout>
  );
}

function proxyBlock(target: string) {
  return (
    `    ProxyPreserveHost On\n` +
    `    ProxyRequests Off\n` +
    `    ProxyPass / ${target}/\n` +
    `    ProxyPassReverse / ${target}/\n` +
    `    RequestHeader set X-Forwarded-Proto "https"\n`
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
