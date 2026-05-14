"use client";

import * as React from "react";
import { ToolLayout } from "@/components/tool-layout";
import { SearchInput } from "@/components/search-input";
import { CopyButton } from "@/components/copy-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Snippet {
  category: string;
  name: string;
  description: string;
  command: string;
}

const SNIPPETS: Snippet[] = [
  // System
  { category: "System", name: "OS info", description: "Kernel, distro and architecture", command: "uname -a; cat /etc/os-release" },
  { category: "System", name: "Uptime & load", description: "Uptime and load average", command: "uptime" },
  { category: "System", name: "CPU info", description: "Display CPU details", command: "lscpu" },
  { category: "System", name: "Memory usage", description: "Human readable memory", command: "free -h" },
  { category: "System", name: "Disk usage", description: "Show partitions and free space", command: "df -hT" },
  { category: "System", name: "Top directories", description: "Largest directories under current path", command: "du -h --max-depth=1 . | sort -h" },

  // Process
  { category: "Process", name: "Top by memory", description: "Top 10 by RSS", command: "ps -eo pid,user,%mem,%cpu,comm --sort=-%mem | head -n 11" },
  { category: "Process", name: "Top by CPU", description: "Top 10 by CPU", command: "ps -eo pid,user,%cpu,%mem,comm --sort=-%cpu | head -n 11" },
  { category: "Process", name: "Find PID by name", description: "Find pid for a process", command: "pgrep -fa <name>" },
  { category: "Process", name: "Kill all by name", description: "Send SIGTERM to all matching processes", command: "pkill -f <name>" },

  // Network
  { category: "Network", name: "Listening ports", description: "TCP/UDP listening sockets", command: "ss -tulpen" },
  { category: "Network", name: "Active connections", description: "Established connections", command: "ss -tnp state established" },
  { category: "Network", name: "Default route", description: "Show default gateway", command: "ip route show default" },
  { category: "Network", name: "Interfaces", description: "Show network interfaces", command: "ip -br addr" },
  { category: "Network", name: "Test reachability", description: "Test TCP connectivity", command: "nc -vz <host> <port>" },
  { category: "Network", name: "Quick DNS", description: "Lookup A record", command: "dig +short <domain>" },

  // Files
  { category: "Files", name: "Find large files", description: "Files > 100M under /var", command: "find /var -type f -size +100M -exec ls -lh {} \\;" },
  { category: "Files", name: "Find recently modified", description: "Modified in last 60 minutes", command: "find . -type f -mmin -60" },
  { category: "Files", name: "Recursive grep", description: "Search content recursively", command: "grep -rni 'pattern' ." },
  { category: "Files", name: "Tail logs", description: "Follow log file", command: "tail -F /var/log/syslog" },
  { category: "Files", name: "Tar create", description: "Create a tar.gz archive", command: "tar -czvf archive.tar.gz <dir>" },
  { category: "Files", name: "Tar extract", description: "Extract a tar.gz archive", command: "tar -xzvf archive.tar.gz" },

  // Permissions
  { category: "Permissions", name: "Recursive chmod files only", description: "Set 644 on files", command: "find . -type f -exec chmod 644 {} \\;" },
  { category: "Permissions", name: "Recursive chmod dirs only", description: "Set 755 on directories", command: "find . -type d -exec chmod 755 {} \\;" },
  { category: "Permissions", name: "Set owner recursively", description: "Change owner", command: "chown -R user:group <path>" },

  // SSH
  { category: "SSH", name: "Generate ed25519 key", description: "Modern SSH keypair", command: "ssh-keygen -t ed25519 -C 'you@example.com'" },
  { category: "SSH", name: "Copy public key", description: "Push key to remote authorized_keys", command: "ssh-copy-id user@host" },
  { category: "SSH", name: "Tunnel local port", description: "Forward local 8080 to remote 80", command: "ssh -L 8080:localhost:80 user@host" },

  // systemd
  { category: "systemd", name: "Service status", description: "Show service status", command: "systemctl status <service>" },
  { category: "systemd", name: "Reload daemons", description: "Reload unit files", command: "systemctl daemon-reload" },
  { category: "systemd", name: "Enable + start", description: "Persist and start a service", command: "systemctl enable --now <service>" },
  { category: "systemd", name: "Service logs", description: "Live tail journal of a service", command: "journalctl -u <service> -f" },

  // Package managers
  { category: "Packages", name: "apt full upgrade", description: "Refresh & upgrade all (Debian/Ubuntu)", command: "apt update && apt full-upgrade -y" },
  { category: "Packages", name: "dnf upgrade", description: "Update all packages (RHEL/Fedora)", command: "dnf -y upgrade --refresh" },
];

export default function Page() {
  const [q, setQ] = React.useState("");

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return SNIPPETS;
    return SNIPPETS.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.command.toLowerCase().includes(query) ||
        s.category.toLowerCase().includes(query)
    );
  }, [q]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, Snippet[]>();
    for (const s of filtered) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category)!.push(s);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <ToolLayout slug="linux-commands">
      <SearchInput
        placeholder="Search commands..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {grouped.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No snippets found.
          </CardContent>
        </Card>
      ) : (
        grouped.map(([cat, items]) => (
          <Card key={cat}>
            <CardHeader>
              <CardTitle className="text-base">{cat}</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {items.map((s) => (
                <div key={s.name} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.description}</p>
                    </div>
                    <CopyButton value={s.command} />
                  </div>
                  <pre className="mt-2 rounded-md bg-muted/50 p-3 text-xs font-mono overflow-x-auto">
                    {s.command}
                  </pre>
                </div>
              ))}
            </CardContent>
          </Card>
        ))
      )}
    </ToolLayout>
  );
}
