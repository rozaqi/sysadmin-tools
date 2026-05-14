import { NextResponse } from "next/server";
import tls from "node:tls";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CertResult {
  subject: tls.PeerCertificate["subject"];
  issuer: tls.PeerCertificate["issuer"];
  validFrom: string;
  validTo: string;
  daysRemaining: number;
  fingerprint: string;
  fingerprint256: string;
  serialNumber: string;
  subjectAltName?: string;
  protocol: string | null;
  cipher?: tls.CipherNameAndProtocol;
}

function inspect(host: string, port: number): Promise<CertResult> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        rejectUnauthorized: false,
        timeout: 8000,
      },
      () => {
        const cert = socket.getPeerCertificate(true);
        if (!cert || Object.keys(cert).length === 0) {
          socket.end();
          reject(new Error("No certificate returned."));
          return;
        }
        const validTo = new Date(cert.valid_to);
        const days = Math.floor(
          (validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );
        const result: CertResult = {
          subject: cert.subject,
          issuer: cert.issuer,
          validFrom: cert.valid_from,
          validTo: cert.valid_to,
          daysRemaining: days,
          fingerprint: cert.fingerprint,
          fingerprint256: cert.fingerprint256,
          serialNumber: cert.serialNumber,
          subjectAltName: cert.subjectaltname,
          protocol: socket.getProtocol(),
          cipher: socket.getCipher(),
        };
        socket.end();
        resolve(result);
      }
    );
    socket.on("error", reject);
    socket.on("timeout", () => {
      socket.destroy();
      reject(new Error("Connection timed out"));
    });
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const host = (url.searchParams.get("host") || "").trim().toLowerCase();
  const port = Number(url.searchParams.get("port") || 443);

  if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
    return NextResponse.json({ error: "Invalid host" }, { status: 400 });
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return NextResponse.json({ error: "Invalid port" }, { status: 400 });
  }
  try {
    const cert = await inspect(host, port);
    return NextResponse.json({ host, port, ...cert });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "SSL inspection failed" },
      { status: 500 }
    );
  }
}
