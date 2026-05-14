"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeOutput } from "@/components/code-output";

export default function Page() {
  const [forceHttps, setForceHttps] = React.useState(true);
  const [forceWww, setForceWww] = React.useState(false);
  const [forceNonWww, setForceNonWww] = React.useState(true);
  const [removeIndex, setRemoveIndex] = React.useState(true);
  const [blockHidden, setBlockHidden] = React.useState(true);
  const [blockEnv, setBlockEnv] = React.useState(true);
  const [disableIndexes, setDisableIndexes] = React.useState(true);
  const [gzip, setGzip] = React.useState(true);
  const [cacheStatic, setCacheStatic] = React.useState(true);
  const [securityHeaders, setSecurityHeaders] = React.useState(true);
  const [customError, setCustomError] = React.useState(true);

  const config = React.useMemo(() => {
    const out: string[] = [];

    if (disableIndexes) out.push("Options -Indexes");
    out.push("");

    if (forceHttps || forceWww || forceNonWww || removeIndex) {
      out.push("<IfModule mod_rewrite.c>");
      out.push("    RewriteEngine On");
      if (forceHttps) {
        out.push("    RewriteCond %{HTTPS} !=on");
        out.push("    RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
      }
      if (forceNonWww) {
        out.push("    RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]");
        out.push("    RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]");
      } else if (forceWww) {
        out.push("    RewriteCond %{HTTP_HOST} !^www\\. [NC]");
        out.push("    RewriteCond %{HTTPS}s ^on(s)|");
        out.push("    RewriteRule ^ http%1://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
      }
      if (removeIndex) {
        out.push("    RewriteCond %{THE_REQUEST} \\s/+(.*?)/?index\\.(php|html?)[\\s?] [NC]");
        out.push("    RewriteRule ^ /%1 [L,R=301]");
      }
      out.push("</IfModule>");
      out.push("");
    }

    if (blockHidden) {
      out.push("# Block dotfiles");
      out.push("<FilesMatch \"^\\.\">");
      out.push("    Require all denied");
      out.push("</FilesMatch>");
      out.push("");
    }

    if (blockEnv) {
      out.push("# Block sensitive files");
      out.push("<FilesMatch \"\\.(env|ini|log|sh|sql|bak|swp)$\">");
      out.push("    Require all denied");
      out.push("</FilesMatch>");
      out.push("");
    }

    if (gzip) {
      out.push("<IfModule mod_deflate.c>");
      out.push("    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json application/xml image/svg+xml");
      out.push("</IfModule>");
      out.push("");
    }

    if (cacheStatic) {
      out.push("<IfModule mod_expires.c>");
      out.push("    ExpiresActive On");
      out.push("    ExpiresByType image/jpeg \"access plus 30 days\"");
      out.push("    ExpiresByType image/png \"access plus 30 days\"");
      out.push("    ExpiresByType image/svg+xml \"access plus 30 days\"");
      out.push("    ExpiresByType text/css \"access plus 7 days\"");
      out.push("    ExpiresByType application/javascript \"access plus 7 days\"");
      out.push("    ExpiresByType font/woff2 \"access plus 1 year\"");
      out.push("</IfModule>");
      out.push("");
    }

    if (securityHeaders) {
      out.push("<IfModule mod_headers.c>");
      out.push("    Header always set X-Content-Type-Options \"nosniff\"");
      out.push("    Header always set X-Frame-Options \"DENY\"");
      out.push("    Header always set Referrer-Policy \"strict-origin-when-cross-origin\"");
      out.push("    Header always set Strict-Transport-Security \"max-age=63072000; includeSubDomains; preload\"");
      out.push("    Header always set Permissions-Policy \"geolocation=(), microphone=(), camera=()\"");
      out.push("</IfModule>");
      out.push("");
    }

    if (customError) {
      out.push("ErrorDocument 403 /403.html");
      out.push("ErrorDocument 404 /404.html");
      out.push("ErrorDocument 500 /500.html");
    }

    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }, [
    forceHttps, forceWww, forceNonWww, removeIndex, blockHidden, blockEnv,
    disableIndexes, gzip, cacheStatic, securityHeaders, customError,
  ]);

  return (
    <ToolLayout slug="htaccess">
      <Card>
        <CardHeader>
          <CardTitle>Options</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-3">
          <Toggle label="Disable directory listing" checked={disableIndexes} onChange={setDisableIndexes} />
          <Toggle label="Force HTTPS" checked={forceHttps} onChange={setForceHttps} />
          <Toggle label="Force non-www" checked={forceNonWww} onChange={(v) => { setForceNonWww(v); if (v) setForceWww(false); }} />
          <Toggle label="Force www" checked={forceWww} onChange={(v) => { setForceWww(v); if (v) setForceNonWww(false); }} />
          <Toggle label="Remove index.php/html" checked={removeIndex} onChange={setRemoveIndex} />
          <Toggle label="Block dotfiles" checked={blockHidden} onChange={setBlockHidden} />
          <Toggle label="Block .env / .ini / .sql" checked={blockEnv} onChange={setBlockEnv} />
          <Toggle label="Enable gzip" checked={gzip} onChange={setGzip} />
          <Toggle label="Cache static assets" checked={cacheStatic} onChange={setCacheStatic} />
          <Toggle label="Security headers" checked={securityHeaders} onChange={setSecurityHeaders} />
          <Toggle label="Custom error documents" checked={customError} onChange={setCustomError} />
        </CardContent>
      </Card>

      <CodeOutput title=".htaccess" value={config} />
    </ToolLayout>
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
