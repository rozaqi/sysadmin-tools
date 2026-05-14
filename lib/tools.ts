import {
  Globe,
  Search,
  Network,
  ShieldCheck,
  Wifi,
  Mail,
  Lock,
  KeyRound,
  Hash,
  Binary,
  ShieldAlert,
  FileKey,
  UserCog,
  ScrollText,
  Database,
  Server,
  FileCode2,
  Settings,
  Terminal,
  Clock,
  ListTree,
  FileText,
  Flame,
  ShieldQuestion,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "Network"
  | "Security"
  | "Database"
  | "Server"
  | "Utilities";

export interface Tool {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
}

export const categories = [
  "All",
  "Network",
  "Security",
  "Database",
  "Server",
  "Utilities",
] as const;

export const tools: Tool[] = [
  // Network
  {
    slug: "whois-lookup",
    name: "WHOIS Lookup",
    description: "Query domain registration information from WHOIS databases.",
    category: "Network",
    icon: Search,
  },
  {
    slug: "dns-lookup",
    name: "DNS Lookup",
    description: "Resolve A, AAAA, MX, NS, TXT and other DNS records.",
    category: "Network",
    icon: Globe,
  },
  {
    slug: "ip-calculator",
    name: "IP/Subnet Calculator",
    description: "Calculate network, broadcast, range and CIDR subnetting.",
    category: "Network",
    icon: Network,
  },
  {
    slug: "ssl-checker",
    name: "SSL/TLS Checker",
    description: "Inspect certificate chain, expiry date and TLS version.",
    category: "Network",
    icon: ShieldCheck,
  },
  {
    slug: "what-is-my-ip",
    name: "What Is My IP",
    description: "Detect your current public IPv4 / IPv6 address.",
    category: "Network",
    icon: Wifi,
  },
  {
    slug: "mail-checker",
    name: "Mail Server Checker",
    description: "Test SMTP, MX records, SPF, DKIM and DMARC records.",
    category: "Network",
    icon: Mail,
  },
  {
    slug: "wireguard-generator",
    name: "WireGuard Config Generator",
    description: "Generate WireGuard server and peer configuration files.",
    category: "Network",
    icon: ShieldQuestion,
  },

  // Security
  {
    slug: "password-generator",
    name: "Password Generator",
    description: "Generate strong, cryptographically random passwords.",
    category: "Security",
    icon: KeyRound,
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    description: "Compute MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes.",
    category: "Security",
    icon: Hash,
  },
  {
    slug: "base64",
    name: "Base64 Encode/Decode",
    description: "Encode or decode text and files using Base64.",
    category: "Security",
    icon: Binary,
  },
  {
    slug: "aes-encrypt",
    name: "AES-256-GCM Encrypt/Decrypt",
    description: "Symmetric encryption using AES-256 in GCM mode.",
    category: "Security",
    icon: Lock,
  },
  {
    slug: "csr-generator",
    name: "CSR Generator",
    description: "Generate OpenSSL command for Certificate Signing Requests.",
    category: "Security",
    icon: FileKey,
  },
  {
    slug: "htpasswd-generator",
    name: "HTPasswd Generator",
    description: "Generate Apache htpasswd entries with bcrypt or APR1.",
    category: "Security",
    icon: UserCog,
  },
  {
    slug: "certbot-generator",
    name: "Certbot Command Generator",
    description: "Build certbot command for Let's Encrypt certificates.",
    category: "Security",
    icon: ScrollText,
  },
  {
    slug: "security-headers-analyzer",
    name: "Security Headers Analyzer",
    description: "Analyze HTTP response headers and security posture.",
    category: "Security",
    icon: ShieldAlert,
  },
  {
    slug: "security-headers-generator",
    name: "Security Headers Generator",
    description: "Generate recommended security headers for web servers.",
    category: "Security",
    icon: ShieldCheck,
  },

  // Database
  {
    slug: "mysql-dump",
    name: "MySQL Dump Generator",
    description: "Build mysqldump backup commands with proper flags.",
    category: "Database",
    icon: Database,
  },
  {
    slug: "postgresql-dump",
    name: "PostgreSQL Dump Generator",
    description: "Build pg_dump backup commands with formats and options.",
    category: "Database",
    icon: Database,
  },
  {
    slug: "mysql-user",
    name: "MySQL User Manager",
    description: "Generate MySQL CREATE USER and GRANT statements.",
    category: "Database",
    icon: UserCog,
  },
  {
    slug: "postgresql-user",
    name: "PostgreSQL User Manager",
    description: "Generate PostgreSQL role creation and grants.",
    category: "Database",
    icon: UserCog,
  },

  // Server
  {
    slug: "apache-vhost",
    name: "Apache VHost Generator",
    description: "Generate Apache virtual host configuration files.",
    category: "Server",
    icon: Server,
  },
  {
    slug: "nginx-server-block",
    name: "Nginx Server Block Generator",
    description: "Generate Nginx server block (vhost) configurations.",
    category: "Server",
    icon: Server,
  },
  {
    slug: "htaccess",
    name: ".htaccess Generator",
    description: "Generate common .htaccess directives for Apache.",
    category: "Server",
    icon: FileCode2,
  },
  {
    slug: "systemd-binary",
    name: "Systemd Service (Binary)",
    description: "Generate systemd unit files for binary applications.",
    category: "Server",
    icon: Settings,
  },
  {
    slug: "systemd-python",
    name: "Systemd Service (Python)",
    description: "Generate systemd unit files for Python applications.",
    category: "Server",
    icon: Settings,
  },
  {
    slug: "iptables-generator",
    name: "IPTables Generator",
    description: "Generate iptables firewall rule scripts.",
    category: "Server",
    icon: Flame,
  },
  {
    slug: "ufw-generator",
    name: "UFW Generator",
    description: "Generate Uncomplicated Firewall (UFW) rule scripts.",
    category: "Server",
    icon: Flame,
  },
  {
    slug: "firewalld-generator",
    name: "Firewalld Generator",
    description: "Generate firewalld zone and rich rule commands.",
    category: "Server",
    icon: Flame,
  },

  // Utilities
  {
    slug: "crontab-generator",
    name: "Crontab Generator",
    description: "Build cron expressions with human readable explanations.",
    category: "Utilities",
    icon: Clock,
  },
  {
    slug: "linux-commands",
    name: "Linux Commands Snippet",
    description: "Searchable cheatsheet of common Linux commands.",
    category: "Utilities",
    icon: Terminal,
  },
];

export function getToolBySlug(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}
