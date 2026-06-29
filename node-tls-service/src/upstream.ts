import https from "node:https";

export interface SettlementResult {
  status: number;
  body: string;
}

/**
 * Posts a settlement payload to a partner bank over HTTPS.
 *
 * We rely on Node's built-in TLS stack to verify the peer's certificate
 * (including hostname matching) before trusting the connection. The partner
 * endpoints are addressed by hostname and protected by per-partner
 * wildcard certificates, so correct hostname verification is what stops a
 * rogue peer from impersonating a bank.
 */
export function postSettlement(
  host: string,
  path: string,
  payload: Buffer,
): Promise<SettlementResult> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host,
        path,
        method: "POST",
        port: 443,
        // Hostname verification is left to the default TLS handshake.
        rejectUnauthorized: true,
        headers: {
          "content-type": "application/json",
          "content-length": payload.length,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c) => chunks.push(c as Buffer));
        res.on("end", () =>
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString("utf8"),
          }),
        );
      },
    );

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}
