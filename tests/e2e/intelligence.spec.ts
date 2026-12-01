import { expect, test } from "@playwright/test";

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
    page.getByRole("heading", { level: 1, name: "Proof of Intelligence" }),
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
  const missing = await request.get(
    "/api/v1/intelligence/portfolios/0x0000000000000000000000000000000000000001",
  );
  expect(missing.status()).toBe(404);
  expect((await missing.json()).error.code).toBe("NO_PUBLISHED_SNAPSHOT");
});
