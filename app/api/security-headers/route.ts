import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECURITY_HEADERS = [
  "strict-transport-security",
  "content-security-policy",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
  "cross-origin-embedder-policy",
  "cross-origin-resource-policy",
];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const target = (url.searchParams.get("url") || "").trim();
  if (!target) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }
  let parsed: URL;
  try {
    parsed = new URL(target);
    if (!/^https?:$/.test(parsed.protocol)) throw new Error();
  } catch {
    return NextResponse.json(
      { error: "Invalid URL. Use http(s)://example.com" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "manual",
      headers: { "User-Agent": "SysAdminTools/1.0" },
      cache: "no-store",
    });
    const allHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      allHeaders[key.toLowerCase()] = value;
    });

    const checks = SECURITY_HEADERS.map((h) => ({
      header: h,
      present: !!allHeaders[h],
      value: allHeaders[h] || null,
    }));

    const score = Math.round(
      (checks.filter((c) => c.present).length / checks.length) * 100
    );

    return NextResponse.json({
      url: parsed.toString(),
      status: res.status,
      score,
      checks,
      headers: allHeaders,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to fetch URL" },
      { status: 500 }
    );
  }
}
