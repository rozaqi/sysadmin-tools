import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for");
  const ip =
    (forwarded ? forwarded.split(",")[0].trim() : null) ||
    headers.get("x-real-ip") ||
    headers.get("cf-connecting-ip") ||
    null;

  return NextResponse.json({
    ip,
    userAgent: headers.get("user-agent"),
    headers: {
      "x-forwarded-for": forwarded,
      "x-real-ip": headers.get("x-real-ip"),
    },
  });
}
