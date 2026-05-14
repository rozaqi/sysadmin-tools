import { NextResponse } from "next/server";
import dns from "node:dns/promises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function safeResolve(host: string, type: string) {
  try {
    return await dns.resolve(host, type as any);
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const domain = (url.searchParams.get("domain") || "").trim().toLowerCase();
  if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    return NextResponse.json({ error: "Invalid domain" }, { status: 400 });
  }
  const [mx, txt, dmarcTxt] = await Promise.all([
    safeResolve(domain, "MX"),
    safeResolve(domain, "TXT"),
    safeResolve(`_dmarc.${domain}`, "TXT"),
  ]);

  const flatTxt = (txt || []).map((r: any) => (Array.isArray(r) ? r.join("") : String(r)));
  const flatDmarc = (dmarcTxt || []).map((r: any) =>
    Array.isArray(r) ? r.join("") : String(r)
  );
  const spf = flatTxt.find((t: string) => t.toLowerCase().startsWith("v=spf1")) || null;
  const dmarc = flatDmarc.find((t: string) => t.toLowerCase().startsWith("v=dmarc1")) || null;

  return NextResponse.json({
    domain,
    mx: mx || [],
    txt: flatTxt,
    spf,
    dmarc,
    notes:
      "DKIM cannot be detected without selector. Try /api/mail-checker?domain=...&dkim=selector",
  });
}
