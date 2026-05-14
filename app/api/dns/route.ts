import { NextResponse } from "next/server";
import dns from "node:dns/promises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RECORD_TYPES = [
  "A",
  "AAAA",
  "CNAME",
  "MX",
  "NS",
  "TXT",
  "SOA",
  "SRV",
  "CAA",
  "PTR",
] as const;

type RecordType = (typeof RECORD_TYPES)[number];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const host = (url.searchParams.get("host") || "").trim().toLowerCase();
  const type = (url.searchParams.get("type") || "A").toUpperCase() as RecordType;

  if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
    return NextResponse.json({ error: "Invalid hostname" }, { status: 400 });
  }
  if (!RECORD_TYPES.includes(type)) {
    return NextResponse.json({ error: "Unsupported record type" }, { status: 400 });
  }

  try {
    const records = await dns.resolve(host, type);
    return NextResponse.json({ host, type, records });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.code || err?.message || "DNS query failed" },
      { status: 500 }
    );
  }
}
