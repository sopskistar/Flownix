import { sqlClient, type DbTransaction } from "@flownix/db";

type Lane =
  | "read"
  | "preview"
  | "anchor"
  | "portfolio"
  | "pilot"
  | "fee-review"
  | "mobile-scout"
  | "mobile-scout-wallet"
  | "wallet-public"
  | "wallet-public-day"
  | "wallet-client";
const limits: Record<Lane, { seconds: number; hits: number }> = {
  read: { seconds: 60, hits: 240 },
  preview: { seconds: 60, hits: 30 },
  anchor: { seconds: 86400, hits: 25 },
  portfolio: { seconds: 86400, hits: 12 },
  pilot: { seconds: 3600, hits: 20 },
  "mobile-scout": { seconds: 60, hits: 20 },
  "mobile-scout-wallet": { seconds: 60, hits: 4 },
  "fee-review": { seconds: 86400, hits: 40 },
  "wallet-public": { seconds: 3600, hits: 40 },
  "wallet-public-day": { seconds: 86400, hits: 200 },
  "wallet-client": { seconds: 3600, hits: 3 },
};

// Durable global lanes use fixed keys. The wallet client lane uses only a
// keyed digest of Vercel's trusted client IP, inside the wallet budget claim.
export async function reserveIntelligence(
  lane: Lane,
  tx?: DbTransaction,
  trustedClientKey?: string,
) {
  const { seconds, hits } = limits[lane];
  const key =
    `intelligence:${lane}` + (trustedClientKey ? `:${trustedClientKey}` : "");
  const [row] = await (tx ?? sqlClient())`
    INSERT INTO api_rate_limits(key,window_start,hits) VALUES(${key},now(),1)
    ON CONFLICT(key) DO UPDATE SET
      hits=CASE WHEN api_rate_limits.window_start<=now()-${seconds}*interval '1 second' THEN 1 ELSE api_rate_limits.hits+1 END,
      window_start=CASE WHEN api_rate_limits.window_start<=now()-${seconds}*interval '1 second' THEN now() ELSE api_rate_limits.window_start END
    WHERE api_rate_limits.window_start<=now()-${seconds}*interval '1 second' OR api_rate_limits.hits<${hits}
    RETURNING hits`;
  return Boolean(row);
}

export function sameIntelligenceOrigin(request: Request) {
  // The platform supplies the configured canonical origin for production.
  const deployment = process.env.VERCEL_URL;
  const previewOrigin =
    process.env.VERCEL === "1" &&
    process.env.VERCEL_ENV === "preview" &&
    deployment &&
    /^[a-z0-9-]+\.vercel\.app$/.test(deployment)
      ? `https://${deployment}`
      : undefined;
  const configured = process.env.NEXTAUTH_URL ?? previewOrigin;
  if (process.env.NODE_ENV === "production" && !configured) return false;
  try {
    return (
      request.headers.get("origin") ===
      new URL(configured ?? request.url).origin
    );
  } catch {
    return false;
  }
}

export async function readIntelligenceJson(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
      "application/json" ||
    !request.body
  )
    throw Error("INVALID_BODY");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let value = "";
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.length;
      if (length > 24_576) {
        await reader.cancel();
        throw Error("INVALID_BODY");
      }
      value += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(value + decoder.decode()) as unknown;
  } finally {
    reader.releaseLock();
  }
}
