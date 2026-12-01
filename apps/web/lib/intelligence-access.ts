import { sqlClient } from "@flownix/db";

type Lane = "read" | "preview" | "anchor" | "portfolio" | "pilot";
const limits: Record<Lane, { seconds: number; hits: number }> = {
  read: { seconds: 60, hits: 240 },
  preview: { seconds: 60, hits: 30 },
  anchor: { seconds: 86400, hits: 25 },
  portfolio: { seconds: 86400, hits: 12 },
  pilot: { seconds: 3600, hits: 20 },
};

// Global, durable budgets use a fixed set of rows. Neither caller-supplied
// addresses nor forwarding headers can create rate-limit keys or bypass them.
export async function reserveIntelligence(lane: Lane) {
  const { seconds, hits } = limits[lane];
  const [row] = await sqlClient()`
    INSERT INTO api_rate_limits(key,window_start,hits) VALUES(${`intelligence:${lane}`},now(),1)
    ON CONFLICT(key) DO UPDATE SET
      hits=CASE WHEN api_rate_limits.window_start<=now()-${seconds}*interval '1 second' THEN 1 ELSE api_rate_limits.hits+1 END,
      window_start=CASE WHEN api_rate_limits.window_start<=now()-${seconds}*interval '1 second' THEN now() ELSE api_rate_limits.window_start END
    WHERE api_rate_limits.window_start<=now()-${seconds}*interval '1 second' OR api_rate_limits.hits<${hits}
    RETURNING hits`;
  return Boolean(row);
}

export function sameIntelligenceOrigin(request: Request) {
  // The platform supplies the configured canonical origin for production.
  const configured = process.env.NEXTAUTH_URL;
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
