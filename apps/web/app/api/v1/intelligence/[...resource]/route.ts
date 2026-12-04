import { getScoutFeed, sqlClient } from "@flownix/db";
import {
  evidenceAddress,
  evidenceHash,
  intelligenceChains,
  researchHash,
  scoutMandate,
} from "@flownix/core";
import { z } from "zod";
import { publicWalletPortfolio } from "../../../../../lib/public-wallets";
import {
  publicAlphaDiscoveryEnabled,
  publicAlphaWallet,
} from "../../../../../lib/public-alpha-wallet";
import { accessAllowed } from "../../../../../lib/auth";
import {
  readIntelligenceJson,
  reserveIntelligence,
  sameIntelligenceOrigin,
} from "../../../../../lib/intelligence-access";
import {
  alphaIdentity,
  caseFollowUp,
  publicCase,
  publicCases,
  publishCase,
  publishWalletSnapshots,
  scoutResults,
  setOwnerWalletMonitor,
  tokenCatalog,
} from "../../../../../lib/intelligence-data";
import {
  describePortfolio,
  ownerRefreshPortfolio,
} from "../../../../../lib/intelligence-portfolio";
import {
  verifiedRegistryConfiguration,
  configuredRegistry,
  findingsForCase,
  indexPublication,
  publicationInput,
  publicationPreview,
  publicationFeeReview,
  pilotAvailable,
  prepareAgenticPilot,
  publicMandates,
  verifyResearch,
} from "../../../../../lib/intelligence-publication";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ resource: string[] }> };
const chains = z.enum(intelligenceChains);
const scopeInput = z
  .object({
    wallet: evidenceAddress,
    token: evidenceAddress,
    chainId: chains,
    question: z.string().trim().min(10).max(500),
    windowHours: z.number().int().min(1).max(168),
  })
  .strict();
const offsetInput = z
  .string()
  .regex(/^\d{1,4}$/)
  .transform(Number);
const limitInput = z
  .string()
  .regex(/^\d{1,2}$/)
  .transform(Number)
  .pipe(z.number().min(1).max(50));
const asAddress = (address: string | undefined) =>
  evidenceAddress.safeParse(address?.toLowerCase());

function ok(
  data: unknown,
  status = 200,
  pagination?: { limit: number; offset: number },
) {
  return Response.json(
    {
      schema: "flownix-intelligence/1",
      data,
      ...(pagination ? { pagination } : {}),
    },
    {
      status,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
function fail(code: string, status: number) {
  return Response.json(
    { schema: "flownix-intelligence/1", error: { code } },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        ...(status === 429 ? { "Retry-After": "60" } : {}),
      },
    },
  );
}

export async function GET(request: Request, ctx: Params) {
  const [resource, first, second, extra] = await ctx.params.then(
    (params) => params.resource,
  );
  if (
    extra ||
    ![
      "cases",
      "tokens",
      "portfolios",
      "wallet-activity",
      "follow-up",
      "forensics",
      "evidence",
      "findings",
      "proof",
      "mandates",
      "scout",
    ].includes(resource)
  )
    return fail("NOT_FOUND", 404);
  const query = new URL(request.url).searchParams;
  const limit = limitInput.safeParse(query.get("limit") ?? "20");
  const offset = offsetInput.safeParse(query.get("offset") ?? "0");
  if (!limit.success || !offset.success) return fail("INVALID_PAGINATION", 400);
  const page = { limit: limit.data, offset: offset.data };
  if (second && resource !== "tokens" && resource !== "evidence")
    return fail("NOT_FOUND", 404);
  try {
    if (!(await reserveIntelligence(resource === "scout" ? "preview" : "read")))
      return fail("RATE_LIMITED", 429);
    if (resource === "cases" && !first)
      return ok(await publicCases(page.limit, page.offset), 200, page);
    if (resource === "mandates" && !first)
      return ok(await publicMandates(page.limit, page.offset), 200, page);
    if (resource === "tokens") {
      const chain = chains.safeParse(first ?? "56");
      if (!chain.success) return fail("INVALID_CHAIN", 400);
      if (!second)
        return ok(
          await tokenCatalog(chain.data, page.limit, page.offset),
          200,
          page,
        );
      const token = asAddress(second);
      if (!token.success) return fail("INVALID_TOKEN", 400);
      const identity = await alphaIdentity({
        chainId: chain.data,
        token: token.data,
      });
      if (!identity) return fail("NOT_FOUND", 404);
      const cases =
        await sqlClient()`SELECT id,document->>'question' AS question,generated_at FROM intelligence_cases
        WHERE token_id=${identity.id} ORDER BY generated_at DESC,id DESC LIMIT ${page.limit} OFFSET ${page.offset}`;
      return ok(
        {
          chainId: chain.data,
          contract: token.data,
          symbol: identity.symbol,
          name: identity.name,
          alphaStatus: identity.status,
          registryObservedAt: identity.last_seen,
          cases,
          source: "Binance Alpha registry",
        },
        200,
        page,
      );
    }
    if (resource === "portfolios") {
      const wallet = asAddress(first);
      if (!wallet.success) return fail("INVALID_WALLET", 400);
      const snapshots = await publicWalletPortfolio(wallet.data);
      return snapshots.length
        ? ok({ wallet: wallet.data, snapshots })
        : fail("NO_PUBLISHED_SNAPSHOT", 404);
    }
    if (!evidenceHash.safeParse(first).success)
      return fail("INVALID_HASH", 400);
    if (resource === "proof") {
      const proof = await verifyResearch(first);
      return proof ? ok(proof) : fail("PROOF_NOT_INDEXED", 404);
    }
    if (resource === "mandates")
      return ok(
        await publicMandates(page.limit, page.offset, first),
        200,
        page,
      );
    if (resource === "scout") {
      const [mandate] = await publicMandates(1, 0, first);
      if (!mandate?.active || mandate.service_status !== "on_demand")
        return fail("ACTIVE_MANDATE_NOT_FOUND", 404);
      const registry = configuredRegistry()!;
      const [report, scheduledFeed] = await Promise.all([
        scoutResults(scoutMandate.parse(mandate.configuration), false),
        getScoutFeed(registry, mandate.id, mandate.version),
      ]);
      return report
        ? ok({ ...report, scheduledFeed })
        : fail("SCOPE_NOT_PUBLISHED", 404);
    }
    const investigation = await publicCase(first);
    if (!investigation) return fail("NOT_FOUND", 404);
    if (resource === "findings")
      return ok(
        await findingsForCase(first, page.limit, page.offset),
        200,
        page,
      );
    if (resource === "follow-up") return ok(await caseFollowUp(investigation));
    if (resource === "forensics") return ok(investigation.document.forensics);
    if (resource === "wallet-activity") {
      const { scope, window, transfers, generatedAt } = investigation.document;
      return ok(
        {
          scope,
          window,
          transfers: transfers.slice(page.offset, page.offset + page.limit),
          generatedAt,
          coverage: "partial",
        },
        200,
        page,
      );
    }
    if (resource === "evidence") {
      if (!evidenceHash.safeParse(second).success)
        return fail("INVALID_TRANSACTION", 400);
      const logs = investigation.document.transfers.filter(
        (row) => row.transaction === second,
      );
      const corroboration = investigation.document.forensics.filter((check) =>
        check.evidence.some((row) => row.transaction === second),
      );
      return logs.length || corroboration.length
        ? ok({ logs, corroboration, scope: investigation.document.scope })
        : fail("EVIDENCE_NOT_PUBLISHED", 404);
    }
    return ok(investigation);
  } catch {
    return fail("DATA_UNAVAILABLE", 503);
  }
}

export async function POST(request: Request, ctx: Params) {
  const [resource, extra] = await ctx.params.then((params) => params.resource);
  if (
    extra ||
    ![
      "draft",
      "pilot",
      "fee-review",
      "submit",
      "scout",
      "case-publish",
      "portfolio-refresh",
      "portfolio-publish",
      "watch-wallet",
      "wallet-discovery",
    ].includes(resource)
  )
    return fail("NOT_FOUND", 404);
  const ownerOnly = [
    "portfolio-refresh",
    "portfolio-publish",
    "case-publish",
    "watch-wallet",
  ].includes(resource);
  if (
    (ownerOnly ||
      resource === "fee-review" ||
      resource === "wallet-discovery" ||
      request.headers.has("origin")) &&
    !sameIntelligenceOrigin(request)
  )
    return fail("ORIGIN_REJECTED", 403);
  if (ownerOnly && !(await accessAllowed()))
    return fail("OWNER_ACCESS_REQUIRED", 403);
  const body = await readIntelligenceJson(request).catch(() => undefined);
  if (body === undefined) return fail("INVALID_BODY", 400);
  try {
    if (resource === "wallet-discovery") {
      if (!publicAlphaDiscoveryEnabled())
        return fail("ALPHA_DISCOVERY_DISABLED", 503);
      const parsed = z
        .object({
          address: z.string().trim().toLowerCase().pipe(evidenceAddress),
        })
        .strict()
        .safeParse(body);
      if (!parsed.success) return fail("INVALID_WALLET", 400);
      const result = await publicAlphaWallet(parsed.data.address, request);
      return ok(result, result.status === "pending" ? 202 : 200);
    }
    if (resource === "portfolio-publish") {
      if (process.env.INTELLIGENCE_PUBLIC_PORTFOLIOS !== "true")
        return fail("PORTFOLIO_PUBLICATION_DISABLED", 503);
      const input = z
        .object({ address: evidenceAddress, confirmed: z.literal(true) })
        .strict()
        .safeParse(body);
      if (!input.success) return fail("INVALID_WALLET_PUBLICATION", 400);
      const chains = await publishWalletSnapshots(input.data.address);
      return chains.length ? ok({ chains }) : fail("NO_SAVED_SNAPSHOT", 422);
    }
    if (resource === "portfolio-refresh") {
      const input = z
        .object({ address: evidenceAddress })
        .strict()
        .safeParse(body);
      if (!input.success) return fail("INVALID_WALLET", 400);
      const result = await ownerRefreshPortfolio(input.data.address);
      return ok({
        ...result,
        snapshots: await describePortfolio(result.snapshots),
      });
    }
    if (resource === "watch-wallet") {
      const input = scopeInput
        .pick({ wallet: true, token: true, chainId: true })
        .extend({ active: z.boolean() })
        .safeParse(body);
      if (!input.success) return fail("INVALID_WALLET_MONITOR", 400);
      const { active, ...scope } = input.data;
      const saved = await setOwnerWalletMonitor(scope, active);
      return saved ? ok(saved) : fail("MONITOR_SCOPE_UNAVAILABLE", 422);
    }
    if (resource === "case-publish") {
      const input = scopeInput.safeParse(body);
      if (!input.success) return fail("INVALID_CASE", 400);
      const { question, windowHours, ...scope } = input.data;
      const result = await publishCase(scope, question, windowHours);
      return result ? ok(result, 201) : fail("NO_CASE_EVIDENCE", 422);
    }
    if (resource === "submit" && !verifiedRegistryConfiguration())
      return fail("REGISTRY_UNAVAILABLE", 503);
    if (resource === "fee-review") {
      const input = publicationInput.safeParse(body);
      if (!input.success) return fail("INVALID_DOCUMENT", 400);
      if (!(await reserveIntelligence("fee-review")))
        return fail("RATE_LIMITED", 429);
      const result = await publicationFeeReview(input.data);
      return result
        ? ok(result)
        : fail("DOCUMENT_SCOPE_OR_REFERENCE_UNAVAILABLE", 422);
    }
    if (resource === "pilot") {
      if (!pilotAvailable()) return fail("PILOT_DISABLED", 503);
      const input = z
        .object({
          publication: publicationInput,
          developerModeChecked: z.literal(true),
        })
        .strict()
        .safeParse(body);
      if (!input.success) return fail("INVALID_PILOT", 400);
      if (!(await reserveIntelligence("pilot")))
        return fail("RATE_LIMITED", 429);
      const pilot = await prepareAgenticPilot(input.data.publication);
      return pilot
        ? ok(pilot)
        : fail("DOCUMENT_SCOPE_OR_REFERENCE_UNAVAILABLE", 422);
    }
    if (resource !== "submit" && !(await reserveIntelligence("preview")))
      return fail("RATE_LIMITED", 429);
    if (resource === "scout") {
      const input = scoutMandate.safeParse(body);
      if (!input.success) return fail("INVALID_MANDATE", 400);
      const preview = await scoutResults(input.data, true);
      return preview
        ? ok({
            preview,
            hash: await researchHash(input.data),
            activation: "preview",
          })
        : fail("SCOPE_NOT_PUBLISHED", 404);
    }
    if (resource === "draft") {
      const input = publicationInput.safeParse(body);
      if (!input.success) return fail("INVALID_DOCUMENT", 400);
      const prepared = await publicationPreview(input.data);
      return prepared
        ? ok(prepared)
        : fail("DOCUMENT_SCOPE_OR_REFERENCE_UNAVAILABLE", 422);
    }
    const input = z
      .object({ publication: publicationInput, transaction: evidenceHash })
      .strict()
      .safeParse(body);
    if (!input.success) return fail("INVALID_PUBLICATION", 400);
    if (!(await reserveIntelligence("anchor")))
      return fail("RATE_LIMITED", 429);
    const saved = await indexPublication(
      input.data.publication,
      input.data.transaction,
    );
    return saved
      ? ok(saved)
      : fail("DOCUMENT_SCOPE_OR_REFERENCE_UNAVAILABLE", 422);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "ALPHA_WALLET_RATE_LIMITED") return fail(code, 429);
    if (
      code === "ALPHA_CLIENT_ID_UNAVAILABLE" ||
      code === "ALPHA_WALLET_RPC_UNAVAILABLE"
    )
      return fail(code, 503);
    if (code === "AGENT_ID_REQUIRED") return fail(code, 403);
    if (code === "PILOT_DISABLED") return fail(code, 503);
    if (
      [
        "CONFIRMATIONS_PENDING",
        "RPC_-32000",
        "RPC_-32001",
        "SCHEMA_MISMATCH",
      ].includes(code)
    )
      return fail("RECEIPT_UNAVAILABLE_OR_PENDING", 409);
    if (
      [
        "ATTESTATION_EVENT_MISMATCH",
        "TRANSACTION_SENDER_OR_DESTINATION_MISMATCH",
        "RECEIPT_MISMATCH_OR_FAILED",
      ].includes(code)
    )
      return fail("ATTESTATION_REJECTED", 422);
    return fail("DATA_UNAVAILABLE", 503);
  }
}
