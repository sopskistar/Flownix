import { mobileScoutRequest } from "../../../lib/mobile-scout";

export async function GET(request: Request) {
  const wallets = new URL(request.url).searchParams.getAll("wallet");
  const result =
    wallets.length === 1 && /^0x[0-9a-f]{40}$/i.test(wallets[0])
      ? await mobileScoutRequest(wallets[0]).catch(() => ({
          status: 503,
          body: "Flownix could not verify the request. Do not send a transaction.",
        }))
      : {
          status: 400,
          body: "Supply exactly one BNB Smart Chain wallet address.",
        };
  return new Response(result.body + "\n", {
    status: result.status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
