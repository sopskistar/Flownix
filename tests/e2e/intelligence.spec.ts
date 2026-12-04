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
  await page.goto("/start");
  await expect(
    page.getByRole("heading", { name: "Start researching with Scout" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "I already have a transaction hash" })
    .click();
  await expect(page).toHaveURL(/#recover-receipt$/);
  await page
    .getByRole("button", { name: "Load draft from this device" })
    .click();
  const recovery = page.getByRole("region", {
    name: "Recover a signed Scout draft",
  });
  await expect(recovery.getByRole("alert")).toContainText("No draft is saved");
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
