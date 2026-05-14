import { NextResponse } from "next/server";
import net from "node:net";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WHOIS_SERVERS: Record<string, string> = {
  com: "whois.verisign-grs.com",
  net: "whois.verisign-grs.com",
  org: "whois.pir.org",
  io: "whois.nic.io",
  dev: "whois.nic.google",
  app: "whois.nic.google",
  id: "whois.id",
  co: "whois.nic.co",
};

function whoisServerFor(domain: string) {
  const tld = domain.split(".").pop()?.toLowerCase() || "";
  return WHOIS_SERVERS[tld] || "whois.iana.org";
}

function whoisQuery(server: string, query: string, timeout = 8000): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection(43, server);
    let data = "";
    socket.setTimeout(timeout);
    socket.on("connect", () => socket.write(query + "\r\n"));
    socket.on("data", (chunk) => (data += chunk.toString("utf8")));
    socket.on("end", () => resolve(data));
    socket.on("timeout", () => {
      socket.destroy();
      reject(new Error("WHOIS request timed out"));
    });
    socket.on("error", reject);
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const domain = (url.searchParams.get("domain") || "").trim().toLowerCase();
  if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    return NextResponse.json({ error: "Invalid domain" }, { status: 400 });
  }
  try {
    const server = whoisServerFor(domain);
    const result = await whoisQuery(server, domain);
    return NextResponse.json({ domain, server, result });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "WHOIS query failed" },
      { status: 500 }
    );
  }
}
