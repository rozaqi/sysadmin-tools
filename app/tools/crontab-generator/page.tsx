"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CodeOutput } from "@/components/code-output";

interface Field {
  label: string;
  value: string;
  setter: (v: string) => void;
  placeholder: string;
}

const PRESETS: { label: string; expr: string }[] = [
  { label: "Every minute", expr: "* * * * *" },
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Every hour", expr: "0 * * * *" },
  { label: "Every day at midnight", expr: "0 0 * * *" },
  { label: "Every Sunday 03:00", expr: "0 3 * * 0" },
  { label: "First of month", expr: "0 0 1 * *" },
  { label: "Reboot", expr: "@reboot" },
];

export default function Page() {
  const [minute, setMinute] = React.useState("0");
  const [hour, setHour] = React.useState("3");
  const [dom, setDom] = React.useState("*");
  const [month, setMonth] = React.useState("*");
  const [dow, setDow] = React.useState("*");
  const [command, setCommand] = React.useState("/usr/local/bin/backup.sh");
  const [error, setError] = React.useState<string | null>(null);

  const expr = React.useMemo(
    () => [minute, hour, dom, month, dow].join(" "),
    [minute, hour, dom, month, dow]
  );

  const validate = () => {
    setError(null);
    const fields = [
      { name: "minute", value: minute, max: 59 },
      { name: "hour", value: hour, max: 23 },
      { name: "day of month", value: dom, max: 31 },
      { name: "month", value: month, max: 12 },
      { name: "day of week", value: dow, max: 7 },
    ];
    for (const f of fields) {
      if (
        !/^(\*|\*\/\d+|(\d+([-,]\d+)*)(\/\d+)?)$/.test(f.value) &&
        f.value !== "@reboot"
      ) {
        setError(`Invalid ${f.name}: ${f.value}`);
        return;
      }
    }
  };

  React.useEffect(() => {
    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute, hour, dom, month, dow]);

  const fullLine = `${expr} ${command}`;

  const description = explain(expr);

  return (
    <ToolLayout slug="crontab-generator">
      <Card>
        <CardHeader>
          <CardTitle>Schedule</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-5 gap-2">
            <F label="Minute" value={minute} setter={setMinute} placeholder="0-59" />
            <F label="Hour" value={hour} setter={setHour} placeholder="0-23" />
            <F label="Day" value={dom} setter={setDom} placeholder="1-31" />
            <F label="Month" value={month} setter={setMonth} placeholder="1-12" />
            <F label="Weekday" value={dow} setter={setDow} placeholder="0-6" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="command">Command</Label>
            <Input
              id="command"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                variant="outline"
                size="sm"
                onClick={() => {
                  if (p.expr === "@reboot") {
                    setMinute("@reboot");
                    setHour("");
                    setDom("");
                    setMonth("");
                    setDow("");
                  } else {
                    const [m, h, d, mo, w] = p.expr.split(" ");
                    setMinute(m); setHour(h); setDom(d); setMonth(mo); setDow(w);
                  }
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">When:</span> {description}
          </p>
        </CardContent>
      </Card>

      <CodeOutput title="Crontab line" value={fullLine} />
    </ToolLayout>
  );
}

function F({ label, value, setter, placeholder }: Field) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input value={value} onChange={(e) => setter(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function explain(expr: string) {
  if (expr.startsWith("@reboot")) return "At system reboot.";
  const parts = expr.split(" ");
  if (parts.length !== 5) return "";
  const [m, h, dom, mo, dow] = parts;
  const everything = m === "*" && h === "*" && dom === "*" && mo === "*" && dow === "*";
  if (everything) return "Every minute.";
  const minStr = m === "*" ? "every minute" : m.startsWith("*/") ? `every ${m.slice(2)} minutes` : `at minute ${m}`;
  const hStr = h === "*" ? "of every hour" : `of hour ${h}`;
  const domStr = dom === "*" ? "" : ` on day ${dom}`;
  const moStr = mo === "*" ? "" : ` in month ${mo}`;
  const dowStr = dow === "*" ? "" : ` on weekday ${dow}`;
  return `${capitalize(minStr)} ${hStr}${domStr}${moStr}${dowStr}.`;
}
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
