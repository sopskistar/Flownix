import { expect, test } from "@playwright/test";

test("the public Intelligence Flow works by keyboard and keeps the real Proof destination", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const flow = page.getByRole("region", { name: "The Intelligence Flow" });
  const scout = flow.getByRole("tab", { name: "Scout", exact: true });
  await expect(scout).toHaveAttribute("aria-selected", "true");
  await scout.focus();
  await scout.press("ArrowRight");
  const wallet = flow.getByRole("tab", {
    name: "Wallet Detective",
    exact: true,
  });
  await expect(wallet).toBeFocused();
  await expect(flow.getByRole("tabpanel")).toContainText(
    "10,684,856 PIEVERSE held",
  );
  await wallet.press("End");
  await expect(flow.getByRole("tabpanel")).toContainText(
    "Evaluate later evidence",
  );
  await expect(flow.getByRole("tab")).toHaveCount(7);
  await flow.locator(".intel-flow-node-hit").nth(2).click();
  await expect(flow.getByRole("tabpanel")).toContainText("Purpose unknown");
  await flow.getByRole("tab", { name: "Monitor", exact: true }).press("Enter");
  await expect(
    flow.getByRole("link", { name: "Open monitoring results" }),
  ).toHaveAttribute("href", /\/intelligence\/scout\/0x/);
  await flow.getByRole("tab", { name: "Proof", exact: true }).press("Enter");
  const panel = flow.getByRole("tabpanel");
  await expect(
    panel.getByRole("link", { name: "Verify the finding" }),
  ).toHaveAttribute(
    "href",
    "/intelligence/proof?hash=0x2a6c7e60c403337f5c8b60c37af54989263b993ce13ea83bc1f80c0f7227239a",
  );
  await expect(panel).toHaveCSS("animation-name", "none");
});

test("public discovery is available while forwarded requests cannot enter the owner workspace", async ({
  request,
  page,
  baseURL,
}) => {
  const forwarded = {
    "x-forwarded-for": "198.51.100.1",
    "x-forwarded-host": "external.example",
  };
  const owner = await request.get("/owner", {
    headers: forwarded,
    maxRedirects: 0,
  });
  expect([302, 307, 308]).toContain(owner.status());
  expect(owner.headers().location).toBe("/login");
  const denied = await request.post("/api/v1/intelligence/portfolio-refresh", {
    headers: {
      ...forwarded,
      origin: new URL(baseURL ?? "http://127.0.0.1:3047").origin,
    },
    data: { address: "0x" + "1".repeat(40) },
  });
  expect(denied.status()).toBe(403);
  const disabledPilot = await request.post("/api/v1/intelligence/pilot", {
    data: {},
  });
  expect(disabledPilot.status()).toBe(503);
  expect((await disabledPilot.json()).error.code).toBe("PILOT_DISABLED");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Owner Workspace" }),
  ).toHaveAttribute("href", "/owner");
  await expect(
    page.getByRole("link", { name: "Browse Alpha intelligence" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Agent ID onboarding" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Follow the flow.*Verify the finding/,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore investigations" }).click();
  await expect(
    page.getByRole("heading", { name: "Sentinel investigations" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Scout", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Preview results" }),
  ).toBeEnabled();
  await page.getByRole("link", { name: "Proof", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Proof verification" }),
  ).toBeVisible();
  await expect(page.getByLabel("Research document hash")).toBeVisible();
  const scrolls = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  expect(scrolls).toBe(false);
});

test("anonymous Wallet Detective displays two genuine fixed-block cases without any live refresh", async ({
  page,
  request,
}) => {
  await page.goto("/intelligence/wallet");
  await expect(
    page.getByRole("heading", { name: "Curated wallet investigations" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "EVAA, AKE and Q wallet" }).click();
  await expect(
    page.getByRole("heading", { name: "BNB Chain holdings" }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "37.7362", exact: false }).first(),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "PIEVERSE and cross-chain holdings" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ethereum holdings" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Balance changes between verified blocks",
    }),
  ).toBeVisible();
  const missing = await request.get(
    "/api/v1/intelligence/portfolios/0x0000000000000000000000000000000000000001",
  );
  expect(missing.status()).toBe(404);
  expect((await missing.json()).error.code).toBe("NO_PUBLISHED_SNAPSHOT");
});

test("the public beginner guide keeps receipt recovery separate from wallet authorization", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });
  await page.route("**/_next/**/*.js*", async (route) => {
    await scriptsReady;
    await route.continue();
  });
  const loadDraft = page.getByRole("button", {
    name: "Load draft from this device",
  });
  try {
    await page.goto("/start", { waitUntil: "commit" });
    await expect(loadDraft).toBeDisabled({ timeout: 5000 });
  } finally {
    releaseScripts();
  }
  await expect(
    page.getByRole("heading", { name: "Start researching with Scout" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "I already have a transaction hash" })
    .click();
  await expect(page).toHaveURL(/#recover-receipt$/);
  await loadDraft.click();
  const recovery = page.getByRole("region", {
    name: "Recover a signed Scout draft",
  });
  await expect(recovery.getByRole("alert")).toContainText("No draft is saved");
  const savedDraft = JSON.stringify({
    type: "mandate",
    action: "mandate_create",
  });
  await page.evaluate(
    (draft) => localStorage.setItem("flownix.scout.pending-draft.v1", draft),
    savedDraft,
  );
  await loadDraft.click();
  await expect(recovery.getByLabel("Saved publication JSON")).toHaveValue(
    savedDraft,
  );
  await expect(recovery.getByRole("alert")).toHaveCount(0);
  await page.getByLabel("Saved publication JSON").fill("invalid JSON");
  await page.getByLabel("Public transaction hash").fill("0x" + "1".repeat(64));
  await page
    .getByRole("button", { name: "Verify receipt and open Scout" })
    .click();
  await expect(recovery.getByRole("alert")).toContainText("document");
  await expect(
    page.getByRole("link", { name: "Open the published PIEVERSE finding" }),
  ).toHaveAttribute("href", /\/intelligence\/proof\?hash=0x/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});

test("mobile Scout review keeps estimates, Binance previews and authorization separate", async ({
  page,
}) => {
  const wallet = "0x" + "1".repeat(40);
  const token = "0x" + "2".repeat(40);
  const sender = "0x" + "3".repeat(40);
  const registry = "0x" + "4".repeat(40);
  const hash = "0x" + "5".repeat(64);
  const data = "0x8d04af57" + "6".repeat(128);
  let lastDraft: { reference: string } | undefined;
  let feeStatus = "unavailable";
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/v1/intelligence/scout", (route) =>
    route.fulfill({
      json: {
        data: {
          hash,
          preview: {
            source: "Browser fixture",
            coverage: "partial",
            generatedAt: new Date().toISOString(),
            lastSuccessfulUpdate: null,
            transfers: [],
            forensics: [],
          },
        },
      },
    }),
  );
  await page.route("**/api/v1/intelligence/draft", (route) => {
    const draft = route.request().postDataJSON();
    if (lastDraft) expect(draft).toEqual(lastDraft);
    lastDraft = draft;
    return route.fulfill({
      json: {
        data: {
          hash,
          transaction: { chainId: 56, to: registry, value: "0x0", data },
          mandateReview: {
            sender,
            recipient: registry,
            researchChainId: "56",
            token,
            wallet,
            windowHours: 24,
            minimumRaw: "0",
            selector: "0x8d04af57",
            reference: draft.reference,
            commitment: hash,
            mandateId: hash,
          },
        },
      },
    });
  });
  await page.route("**/api/v1/intelligence/fee-review", (route) => {
    expect(route.request().postDataJSON()).toEqual(lastDraft);
    return route.fulfill({
      json: {
        data:
          feeStatus === "estimated"
            ? {
                status: feeStatus,
                gasUnits: "98521",
                feeLowBnb: "0.00000492605",
                feeHighBnb: "0.00000492605",
                gasPricesGwei: ["0.05", "0.05"],
                balanceBnb: "0.001",
                block: 650,
                estimatedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 90_000).toISOString(),
                blockHash: hash,
              }
            : { status: feeStatus },
      },
    });
  });
  await page.goto("/start?wallet=" + wallet + "&token=" + token);
  await page.getByRole("button", { name: "Preview results" }).click();
  await page
    .locator("summary")
    .filter({ hasText: /^Activate with your Agent ID$/ })
    .click();
  await page.getByLabel("Agentic Wallet address").fill(sender);
  await page.getByLabel("I checked Developer Mode on my device").check();
  await page.getByRole("button", { name: "Prepare wallet preview" }).click();
  await expect(
    page.getByRole("heading", { name: "Review your Scout transaction" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Prepare wallet preview" }).click();
  await page.getByText("Try Binance AI Pro", { exact: true }).click();
  await expect(page.getByLabel("Preview prompt")).toHaveValue(
    /wallet gas-price.*--binanceChainId 56/s,
  );
  await expect(page.getByLabel("Preview prompt")).toHaveValue(
    /If the official tool is available.*stop after preview\./s,
  );
  await page
    .getByText("After reviewing a successful preview", { exact: true })
    .click();
  const checked = page.getByLabel(/I reviewed the matching/);
  await expect(checked).toBeDisabled();
  await page
    .getByRole("button", { name: "Check estimated network fee" })
    .click();
  await expect(
    page.getByText("The independent fee estimate is unavailable."),
  ).toBeVisible();
  await expect(checked).toBeDisabled();
  feeStatus = "estimated";
  await page.getByRole("button", { name: "Refresh fee estimate" }).click();
  await expect(
    page.getByText("0.00000492605 BNB", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Authorization prompt")).toHaveCount(0);
  await checked.check();
  await expect(page.getByLabel("Authorization prompt")).toHaveValue(
    /Binance did not show a transaction fee.*stop without execution/,
  );
  await expect(
    page.getByText(/reuse the same prepared operation/),
  ).toBeVisible();
  await expect(page.getByText(/requireConfirmation=false/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.clock.fastForward(91_000);
  await expect(
    page.getByText("Fee estimate expired. Refresh the same saved draft."),
  ).toBeVisible();
  await expect(page.getByLabel("Authorization prompt")).toHaveCount(0);
});
