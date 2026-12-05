import {
  alphaMarketTicker,
  alphaQuotesEnabled,
} from "../../../../../lib/alpha-market-ticker";

export async function GET(request: Request) {
  const chain = new URL(request.url).searchParams.get("chain") ?? "56";
  if (chain !== "56" && chain !== "1")
    return Response.json(
      { error: "Unsupported market network" },
      { status: 400 },
    );
  if (!alphaQuotesEnabled())
    return Response.json(
      { error: "Public market quotes are unavailable" },
      { status: 404 },
    );
  try {
    return Response.json({ data: await alphaMarketTicker(chain) });
  } catch {
    return Response.json(
      { error: "Market observations are temporarily unavailable" },
      { status: 503 },
    );
  }
}
